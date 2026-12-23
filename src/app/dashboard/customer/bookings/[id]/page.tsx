"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, Download, Flag, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, apiPost, friendlyError } from "@/lib/api";
import { bookingId, bookingPaymentStatus, bookingStatus, bookingTitle, bookingTotal, isAwaitingPayment } from "@/lib/normalize";
import { downloadBookingPdf } from "@/lib/pdf";
import { cn, formatBDT } from "@/lib/utils";
import type { Booking } from "@/types";
import { BookingSummary, StatusTracker } from "@/components/booking-views";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import {
  Button, Card, ConfirmDialog, ErrorState, Label, Modal, Skeleton, Textarea,
} from "@/components/ui";

function BookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = useApi<Booking>(`/api/bookings/${params.id}`);
  const booking = query.data;
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reporting, setReporting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const paymentHandled = useRef(false);

  // SSLCommerz return: /dashboard/customer/bookings/[id]?payment=success|failed|cancelled
  useEffect(() => {
    const payment = searchParams.get("payment");
    if (!payment || paymentHandled.current) return;
    paymentHandled.current = true;
    if (payment === "success") toast.success("Payment successful — thank you! Your receipt is ready below.");
    else if (payment === "failed") toast.error("Payment failed. No charge was completed — you can try again.");
    else if (payment === "cancelled") toast.info("Payment cancelled. Your booking is still Awaiting Payment.");
    void query.refetch();
    router.replace(`/dashboard/customer/bookings/${params.id}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (query.loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" /><Skeleton className="h-12 w-96 max-w-full" />
        <Skeleton className="h-28 w-full" /><Skeleton className="h-[420px] w-full" />
      </div>
    );
  }
  if (query.error || !booking) {
    return (
      <div>
        <ErrorState message={query.error || "Booking not found."} onRetry={query.refetch} />
        <div className="mt-6"><Link href="/dashboard/customer/bookings"><Button variant="outline"><ArrowLeft className="h-4 w-4" /> Back to my bookings</Button></Link></div>
      </div>
    );
  }

  const status = bookingStatus(booking);
  const paymentStatus = bookingPaymentStatus(booking);
  const awaiting = isAwaitingPayment(booking);
  const paid = paymentStatus === "Paid";

  const pay = async () => {
    setPaying(true);
    try {
      const data = await apiPost<{ gatewayUrl?: string; url?: string }>(
        "/api/payments/sslcommerz/init", { bookingId: bookingId(booking) });
      const gatewayUrl = data?.gatewayUrl || data?.url;
      if (!gatewayUrl) throw new Error("The payment gateway did not return a checkout URL.");
      toast.info("Redirecting to SSLCommerz secure checkout…");
      window.location.href = gatewayUrl;
    } catch (err) {
      toast.error(friendlyError(err, "Could not start payment. Please try again."));
      setPaying(false);
    }
  };
  const cancel = async () => {
    setCancelling(true);
    try {
      await apiPatch(`/api/bookings/${bookingId(booking)}/cancel`);
      toast.success("Booking cancelled.");
      setCancelOpen(false);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not cancel this booking.")); }
    finally { setCancelling(false); }
  };
  const report = async () => {
    if (reportText.trim().length < 5) { toast.error("Please describe the issue in a few words."); return; }
    setReporting(true);
    try {
      await apiPost(`/api/bookings/${bookingId(booking)}/report`, { issue: reportText.trim() });
      toast.success("Issue reported. The CaterPro team will review it.");
      setReportOpen(false); setReportText("");
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not submit your report.")); }
    finally { setReporting(false); }
  };
  const review = async () => {
    setReviewing(true);
    try {
      await apiPost(`/api/bookings/${bookingId(booking)}/review`, { rating, comment: comment.trim() });
      toast.success("Thank you for your review!");
      setComment("");
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not submit your review.")); }
    finally { setReviewing(false); }
  };

  return (
    <div>
      <Link href="/dashboard/customer/bookings" className="inline-flex items-center gap-2 text-sm font-medium text-forest transition hover:text-brass-dark">
        <ArrowLeft className="h-4 w-4" /> Back to my bookings
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl text-forest">{bookingTitle(booking)}</h1>
        <BookingStatusBadge booking={booking} />
        <PaymentStatusBadge booking={booking} />
      </div>

      <Card className="mt-6 p-6">
        <StatusTracker booking={booking} />
      </Card>

      {awaiting && (
        <Card className="mt-6 border-amber-300 bg-amber-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-amber-950">Awaiting Payment — {formatBDT(bookingTotal(booking))}</h2>
              <p className="mt-1 max-w-lg text-sm text-amber-900/75">
                Your event is complete. Pay securely via SSLCommerz (cards, bKash, Nagad and more) to close this booking.
              </p>
            </div>
            <Button variant="brass" size="lg" loading={paying} onClick={pay}>
              {!paying && <CreditCard className="h-5 w-5" />}
              {paying ? "Processing…" : `Pay ${formatBDT(bookingTotal(booking))}`}
            </Button>
          </div>
        </Card>
      )}
      {paid && (
        <Card className="mt-6 border-emerald-200 bg-emerald-50 p-6">
          <h2 className="font-display text-2xl text-emerald-950">Paid in full — thank you!</h2>
          <p className="mt-1 text-sm text-emerald-900/75">Your receipt is available as a PDF below.</p>
        </Card>
      )}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <BookingSummary booking={booking} showManager />
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-2xl text-forest">Actions</h2>
            <div className="mt-4 space-y-3">
              <Button variant="outline" className="w-full" onClick={() => {
                try { downloadBookingPdf(booking); toast.success(paid ? "Receipt downloaded." : "Quotation downloaded."); }
                catch { toast.error("Could not generate the PDF."); }
              }}>
                <Download className="h-4.5 w-4.5" /> Download {paid ? "receipt" : "quotation"} (PDF)
              </Button>
              {status === "Pending" && (
                <Button variant="ghost" className="w-full text-red-700 hover:bg-red-50" onClick={() => setCancelOpen(true)}>
                  <XCircle className="h-4.5 w-4.5" /> Cancel booking
                </Button>
              )}
              <Button variant="ghost" className="w-full" onClick={() => setReportOpen(true)}>
                <Flag className="h-4.5 w-4.5 text-brass" /> Report an issue
              </Button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink/55">
              Payment unlocks only after the catering partner marks your event Completed.
              Managers can never mark a booking as Paid manually.
            </p>
          </Card>

          {paid && !booking.review && (
            <Card className="p-6">
              <h2 className="font-display text-2xl text-forest">Review your event</h2>
              <div className="mt-4 flex gap-1.5" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button key={value} role="radio" aria-checked={rating === value} aria-label={`${value} stars`}
                    onClick={() => setRating(value)} className="cursor-pointer transition hover:scale-110">
                    <Star className={cn("h-8 w-8", value <= rating ? "fill-brass text-brass" : "text-forest/25")} />
                  </button>
                ))}
              </div>
              <Label htmlFor="review-comment" className="mt-4">Your review</Label>
              <Textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)}
                placeholder="How was the food, service and timing?" />
              <Button className="mt-4 w-full" loading={reviewing} onClick={review}>Submit review</Button>
            </Card>
          )}
          {booking.review && (
            <Card className="p-6">
              <h2 className="font-display text-2xl text-forest">Your review</h2>
              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} className={cn("h-5 w-5", value <= booking.review!.rating ? "fill-brass text-brass" : "text-forest/25")} />
                ))}
              </div>
              {booking.review.comment && <p className="mt-2 text-sm leading-relaxed text-ink/75">“{booking.review.comment}”</p>}
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog open={cancelOpen} danger loading={cancelling} title="Cancel this booking?"
        description="The catering partner will be notified. This cannot be undone."
        confirmLabel="Yes, cancel booking" onConfirm={cancel} onClose={() => setCancelOpen(false)} />
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report an issue">
        <Label htmlFor="report-issue">What went wrong?</Label>
        <Textarea id="report-issue" value={reportText} onChange={(e) => setReportText(e.target.value)}
          placeholder="Describe the issue — the CaterPro admin team will review it." />
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setReportOpen(false)} disabled={reporting}>Cancel</Button>
          <Button loading={reporting} onClick={report}>Submit report</Button>
        </div>
      </Modal>
    </div>
  );
}

export default function CustomerBookingDetails() {
  return (
    <Suspense fallback={<div className="space-y-4"><Skeleton className="h-12 w-96 max-w-full" /><Skeleton className="h-[420px] w-full" /></div>}>
      <BookingDetailsContent />
    </Suspense>
  );
}
