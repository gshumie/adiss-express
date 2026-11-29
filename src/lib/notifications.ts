import nodemailer from "nodemailer";
import { formatETB, formatOrderTime } from "@/lib/format";
import { Order } from "@/types/delivery";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function sendGmailNotification(order: Order): Promise<void> {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.trim();
  const to =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() ||
    user ||
    "getasewshumie@gmail.com";

  if (!user || !pass) {
    console.warn(
      "[notifications] Skipping Gmail alert: GMAIL_USER or GMAIL_APP_PASSWORD is not set."
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">${item.quantity}× ${escapeHtml(item.title)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;">${formatETB(item.price * item.quantity)}</td>
      </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:#020617;color:#ffffff;padding:20px 24px;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#34d399;font-weight:bold;">New Local Delivery Order</div>
      <h1 style="margin:6px 0 0;font-size:22px;">${escapeHtml(order.id)} · ${formatETB(order.total)}</h1>
      <p style="margin:6px 0 0;font-size:12px;color:#cbd5e1;">Placed ${escapeHtml(formatOrderTime(order.createdAt))}</p>
    </div>
    <div style="padding:20px 24px;">
      <p style="margin:0 0 12px;"><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.phoneNumber)})</p>
      <p style="margin:0 0 12px;"><strong>Delivery Zone:</strong> ${escapeHtml(order.zoneName)}</p>
      <p style="margin:0 0 12px;"><strong>Address / Landmark:</strong> ${escapeHtml(order.address)}</p>
      <p style="margin:0 0 12px;"><strong>Payment Method:</strong> ${escapeHtml(order.paymentMethod)}</p>
      ${order.payerPhone ? `<p style="margin:0 0 12px;"><strong>Payer Phone:</strong> ${escapeHtml(order.payerPhone)}</p>` : ""}
      ${order.paymentReference ? `<p style="margin:0 0 12px;"><strong>Transaction Reference:</strong> <span style="font-family:monospace;font-weight:bold;">${escapeHtml(order.paymentReference)}</span></p>` : ""}
      ${order.notes ? `<p style="margin:0 0 16px;padding:10px 12px;background:#fffbeb;border-radius:8px;color:#78350f;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}

      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:14px;">
        <thead>
          <tr style="background:#f8fafc;">
            <th style="padding:8px 12px;text-align:left;border-bottom:2px solid #cbd5e1;">Item</th>
            <th style="padding:8px 12px;text-align:right;border-bottom:2px solid #cbd5e1;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
          <tr>
            <td style="padding:8px 12px;color:#475569;">Subtotal</td>
            <td style="padding:8px 12px;text-align:right;font-family:monospace;">${formatETB(order.subtotal)}</td>
          </tr>
          <tr>
            <td style="padding:8px 12px;color:#475569;">Delivery Fee</td>
            <td style="padding:8px 12px;text-align:right;font-family:monospace;">${formatETB(order.deliveryFee)}</td>
          </tr>
          <tr style="background:#ecfdf5;font-weight:bold;">
            <td style="padding:10px 12px;">Total Due</td>
            <td style="padding:10px 12px;text-align:right;font-family:monospace;color:#047857;">${formatETB(order.total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `"AddisExpress Orders" <${user}>`,
    to,
    subject: `New Order ${order.id} — ${formatETB(order.total)} (${order.customerName})`,
    html,
  });
}

export async function sendOrderNotifications(order: Order): Promise<void> {
  try {
    await sendGmailNotification(order);
  } catch (error) {
    console.error("[notifications] Gmail notification failed:", error);
  }
}
