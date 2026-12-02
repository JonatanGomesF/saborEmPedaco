import QRCode from "qrcode";

const DEFAULT_USB_PRINTER_NAME = "KP-IM607 / POS58";

let printerConnected = false;

export type ReceiptOrderItem = {
  name: string;
  size?: string;
  quantity: number;
  price: number;
  extras?: Array<{ name: string; price: number }>;
  observation?: string;
};

export type ReceiptOrderData = {
  id: number;
  customer_name: string;
  customer_phone: string;
  street: string;
  number: string;
  district?: string;
  cep?: string;
  items: ReceiptOrderItem[];
  total: number;
  payment_method: string;
  change_for?: number | null;
  notes?: string;
  created_at?: string;
  latitude?: number | null;
  longitude?: number | null;
  location_url?: string | null;
  location_accuracy?: number | null;
};

export type ComandaItemPrintData = {
  comandaCode: string;
  comandaLabel: string;
  itemName: string;
  itemSize?: string | null;
  quantity: number;
  unitPrice: number;
  observation?: string | null;
  addedBy?: string | null;
  createdAt?: string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatPrintText(value?: string | null) {
  return escapeHtml((value ?? "").toLocaleUpperCase("pt-BR"));
}

export function extractOrderMapsUrl(order: {
  location_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  notes?: string | null;
}): string {
  if (order.location_url && order.location_url.trim()) {
    return order.location_url.trim();
  }
  if (
    order.latitude != null &&
    order.longitude != null &&
    !isNaN(Number(order.latitude)) &&
    !isNaN(Number(order.longitude))
  ) {
    return `https://www.google.com/maps?q=${order.latitude},${order.longitude}`;
  }
  if (order.notes) {
    const match = order.notes.match(
      /https:\/\/(?:www\.)?(?:google\.com\/maps|maps\.google\.com)[^\s|)]+/i
    );
    if (match) {
      return match[0].replace(/[.,;]+$/, "");
    }
  }
  return "";
}

export async function generateQrCodeDataUrl(text: string): Promise<string> {
  if (!text || !text.trim()) return "";
  try {
    return await QRCode.toDataURL(text.trim(), {
      width: 180,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    });
  } catch (err) {
    console.error("Erro ao gerar QR Code para impressao:", err);
    return "";
  }
}

function buildReceiptHtml(text: string) {
  const content = formatPrintText(text);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>IMPRESSAO ${DEFAULT_USB_PRINTER_NAME}</title>
    <style>
      @page {
        size: 58mm auto;
        margin: 2mm;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        color: #000;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.35;
        text-transform: uppercase;
      }

      .receipt {
        width: 52mm;
        white-space: pre-wrap;
        overflow-wrap: break-word;
        text-transform: uppercase;
      }
    </style>
  </head>
  <body>
    <pre class="receipt">${content}

</pre>
  </body>
</html>`;
}

function buildOrderReceiptHtml(order: ReceiptOrderData, qrCodeDataUrl?: string) {
  const createdAt = order.created_at ? new Date(order.created_at) : new Date();
  const formattedDate = formatPrintText(createdAt.toLocaleString("pt-BR"));

  let itemsHtml = "";
  (order.items ?? []).forEach((item) => {
    const sizeStr = item.size ? ` (${formatPrintText(item.size)})` : "";
    const subtotal = (item.price * item.quantity).toFixed(2);
    itemsHtml += `
      <div style="margin-bottom: 8px;">
        <div style="font-size: 16px; font-weight: 900; line-height: 1.25;">${item.quantity}X ${formatPrintText(item.name)}${sizeStr}</div>`;

    if (item.extras && item.extras.length > 0) {
      item.extras.forEach((extra) => {
        itemsHtml += `<div style="font-size: 14px; font-weight: 700; padding-left: 6px;">+ ${formatPrintText(extra.name)} R$ ${extra.price.toFixed(2)}</div>`;
      });
    }

    if (item.observation) {
      itemsHtml += `<div style="font-size: 15px; font-weight: 900; padding-left: 6px; margin-top: 2px;">OBS: ${formatPrintText(item.observation)}</div>`;
    }

    itemsHtml += `<div style="font-size: 13px; font-weight: 700; text-align: right; margin-top: 2px;">SUBTOTAL: R$ ${subtotal}</div>
      </div>`;
  });

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>PEDIDO #${order.id} - BOM SABOR RESTAURANTE</title>
    <style>
      @page {
        size: 58mm auto;
        margin: 2mm;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 0;
        color: #000;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.3;
        text-transform: uppercase;
      }

      .receipt {
        width: 52mm;
        margin: 0 auto;
        overflow-wrap: break-word;
        text-transform: uppercase;
      }

      .text-center {
        text-align: center;
      }

      .bold {
        font-weight: 900;
      }

      .divider {
        border-top: 2px dashed #000;
        margin: 6px 0;
      }

      .qr-container {
        text-align: center;
        margin: 6px 0;
        padding: 4px 0;
        background: #ffffff;
      }

      .qr-container img {
        width: 140px;
        height: 140px;
        margin: 0 auto;
        display: block;
        image-rendering: -webkit-optimize-contrast;
      }

      .qr-label {
        font-size: 14px;
        font-weight: 900;
        margin-bottom: 4px;
        text-transform: uppercase;
      }

      .qr-caption {
        font-size: 12px;
        font-weight: 700;
        margin-top: 4px;
        line-height: 1.25;
        text-align: center;
      }

      .section-label {
        font-size: 14px;
        font-weight: 900;
        text-transform: uppercase;
        margin-top: 6px;
      }
    </style>
  </head>
  <body>
    <div class="receipt">
      <div class="text-center bold" style="font-size: 16px;">BOM SABOR RESTAURANTE</div>
      <div class="text-center bold" style="font-size: 18px; margin: 3px 0;">PEDIDO #${order.id}</div>
      <div class="text-center" style="font-size: 13px;">${formattedDate}</div>
      
      <div class="divider"></div>

      <div class="section-label">CLIENTE:</div>
      <div>${formatPrintText(order.customer_name || "CLIENTE")}</div>

      ${order.customer_phone ? `<div class="section-label">WHATSAPP:</div><div>${formatPrintText(order.customer_phone)}</div>` : ""}

      <div class="section-label">ENDEREÇO DE ENTREGA:</div>
      <div>${formatPrintText(order.street || "")}, ${formatPrintText(order.number || "")}</div>
      ${order.district ? `<div>BAIRRO: ${formatPrintText(order.district)}</div>` : ""}
      ${order.cep ? `<div>CEP: ${formatPrintText(order.cep)}</div>` : ""}

      ${
        qrCodeDataUrl
          ? `
      <div class="divider"></div>
      <div class="qr-container">
        <div class="qr-label">LOCALIZAÇÃO GPS:</div>
        <img src="${qrCodeDataUrl}" alt="QR CODE LOCALIZAÇÃO GPS" />
        <div class="qr-caption">ESCANEIE PARA ABRIR A LOCALIZAÇÃO NO GOOGLE MAPS</div>
      </div>
      `
          : ""
      }

      ${
        order.notes && order.notes.trim()
          ? `
      <div class="divider"></div>
      <div class="section-label">REFERÊNCIA / OBS:</div>
      <div style="font-size: 14px; font-weight: 900;">${formatPrintText(order.notes)}</div>
      `
          : ""
      }

      <div class="divider"></div>
      <div class="section-label">ITENS:</div>
      ${itemsHtml}

      <div class="divider"></div>
      <div><span class="bold">PAGAMENTO:</span> ${formatPrintText(order.payment_method || "PIX")}</div>
      ${order.change_for ? `<div><span class="bold">TROCO P/:</span> R$ ${order.change_for.toFixed(2)}</div>` : ""}
      <div class="bold" style="font-size: 18px; margin-top: 5px;">TOTAL: R$ ${Number(order.total || 0).toFixed(2)}</div>
      
      <div class="divider"></div>
      <div class="text-center bold" style="font-size: 13px; margin-top: 6px;">OBRIGADO PELA PREFERÊNCIA!</div>
      <div style="height: 12mm;"></div>
    </div>
  </body>
</html>`;
}

function buildComandaItemReceiptHtml(data: ComandaItemPrintData) {
  const createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  const formattedDate = formatPrintText(createdAt.toLocaleString("pt-BR"));
  const sizeStr = data.itemSize ? ` (${formatPrintText(data.itemSize)})` : "";
  const unitPrice = Number(data.unitPrice || 0);
  const quantity = Math.max(1, Number(data.quantity || 1));
  const subtotal = (unitPrice * quantity).toFixed(2);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>ITEM COMANDA ${formatPrintText(data.comandaCode)}</title>
    <style>
      @page {
        size: 58mm auto;
        margin: 2mm;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 0;
        color: #000;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.3;
        text-transform: uppercase;
      }

      .receipt {
        width: 52mm;
        margin: 0 auto;
        overflow-wrap: break-word;
        text-transform: uppercase;
      }

      .text-center {
        text-align: center;
      }

      .bold {
        font-weight: 900;
      }

      .divider {
        border-top: 2px dashed #000;
        margin: 7px 0;
      }

      .obs-box {
        border: 2px solid #000;
        padding: 5px 6px;
        margin-top: 8px;
        font-size: 16px;
        font-weight: 900;
        line-height: 1.25;
      }
    </style>
  </head>
  <body>
    <div class="receipt">
      <div class="text-center bold" style="font-size: 14px;">BOM SABOR • COMANDA / COZINHA</div>
      <div class="text-center bold" style="font-size: 20px; margin: 4px 0;">${formatPrintText(data.comandaLabel)}</div>
      <div class="text-center" style="font-size: 13px;">${formatPrintText(data.comandaCode)} • ${formattedDate}</div>
      ${
        data.addedBy
          ? `<div class="text-center" style="font-size: 13px; margin-top: 2px;">ATENDENTE: ${formatPrintText(data.addedBy)}</div>`
          : ""
      }

      <div class="divider"></div>

      <div class="bold" style="font-size: 20px; line-height: 1.25; margin: 4px 0;">
        ${quantity}X ${formatPrintText(data.itemName)}${sizeStr}
      </div>

      ${
        data.observation && data.observation.trim()
          ? `<div class="obs-box">OBS: ${formatPrintText(data.observation)}</div>`
          : ""
      }

      <div class="divider"></div>

      <div style="font-size: 14px;">VALOR UNIT: R$ ${unitPrice.toFixed(2)}</div>
      <div class="bold" style="font-size: 16px; margin-top: 2px;">SUBTOTAL: R$ ${subtotal}</div>
      <div style="height: 12mm;"></div>
    </div>
  </body>
</html>`;
}

export function isUsbPrinterAvailable() {
  return typeof window !== "undefined" && typeof window.print === "function";
}

export function isUsbPrinterConnected() {
  return printerConnected;
}

export async function connectUsbPrinter() {
  if (!isUsbPrinterAvailable()) {
    throw new Error("Impressao pelo navegador nao esta disponivel neste ambiente.");
  }

  printerConnected = true;
  return { name: DEFAULT_USB_PRINTER_NAME };
}

export async function disconnectUsbPrinter() {
  printerConnected = false;
}

async function printHtmlViaIframe(htmlContent: string) {
  if (!isUsbPrinterAvailable()) {
    throw new Error("Impressao pelo navegador nao esta disponivel neste ambiente.");
  }

  if (!isUsbPrinterConnected()) {
    await connectUsbPrinter();
  }

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");

  document.body.appendChild(iframe);

  const frameWindow = iframe.contentWindow;
  const frameDocument = iframe.contentDocument ?? frameWindow?.document;

  if (!frameWindow || !frameDocument) {
    iframe.remove();
    throw new Error("Nao foi possivel preparar a area de impressao.");
  }

  frameDocument.open();
  frameDocument.write(htmlContent);
  frameDocument.close();

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 300);
  });

  frameWindow.focus();
  frameWindow.print();

  window.setTimeout(() => {
    iframe.remove();
  }, 1000);
}

export async function printUsbText(text: string) {
  return printHtmlViaIframe(buildReceiptHtml(text));
}

export async function printOrderReceipt(order: ReceiptOrderData) {
  const mapsUrl = extractOrderMapsUrl(order);

  let qrCodeDataUrl = "";
  if (mapsUrl) {
    qrCodeDataUrl = await generateQrCodeDataUrl(mapsUrl);
  }

  return printHtmlViaIframe(buildOrderReceiptHtml(order, qrCodeDataUrl));
}

export async function printComandaItemReceipt(data: ComandaItemPrintData) {
  return printHtmlViaIframe(buildComandaItemReceiptHtml(data));
}

export function getDefaultUsbPrinterName() {
  return DEFAULT_USB_PRINTER_NAME;
}
