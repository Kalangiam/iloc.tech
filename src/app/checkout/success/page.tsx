import type { Metadata } from "next";
import { CheckCircle2, Clock } from "lucide-react";
import { Container } from "@/components/layout/container";
import { LinkButton } from "@/components/ui/link-button";
import { requireUser } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { Order } from "@/server/db/models/commerce";

export const metadata: Metadata = { title: "Order status", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Shows the status stored in OUR database. The URL alone never proves payment. */
export default async function Success({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: number } = await searchParams;
  const user = await requireUser("/account/orders");
  await connectDb();
  const order = number && /^ILOC-[A-Z0-9]{6,20}$/.test(number) ? await Order.findOne({ number, userId: user.id }).lean() : null;
  const paid = order?.status === "paid";
  return (
    <Container className="max-w-xl py-24 text-center">
      {paid ? <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden /> : <Clock className="mx-auto size-12 text-muted-foreground" aria-hidden />}
      <h1 className="mt-6 text-3xl font-semibold">{paid ? "Payment received" : order ? "Confirming your payment" : "Order not found"}</h1>
      <p className="mt-3 text-muted-foreground">
        {paid ? `Order ${order!.number} is confirmed. Your purchases are now in your account.`
          : order ? `Order ${order.number} is waiting for payment confirmation from the provider. This usually takes a few seconds; refresh this page, and check your orders later if it does not update.`
          : "We could not find that order on your account."}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <LinkButton href="/account/purchases">My purchases</LinkButton>
        <LinkButton href="/account/orders" variant="outline">Orders</LinkButton>
      </div>
    </Container>
  );
}
