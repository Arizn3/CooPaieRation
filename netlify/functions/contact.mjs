import nodemailer from "nodemailer";

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
        },
    });
}

function cleanText(value, maxLength) {
    if (typeof value !== "string") return "";
    return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLength);
}

export default async (request) => {
    if (request.method !== "POST") {
        return jsonResponse({ error: "Méthode non autorisée." }, 405);
    }

    const origin = request.headers.get("origin");
    let sameOrigin = false;
    try {
        sameOrigin = Boolean(origin) && new URL(origin).origin === new URL(request.url).origin;
    } catch {
        sameOrigin = false;
    }
    if (!sameOrigin) {
        return jsonResponse({ error: "Origine non autorisée." }, 403);
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
        return jsonResponse({ error: "Format de requête invalide." }, 415);
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 12_000) {
        return jsonResponse({ error: "Message trop volumineux." }, 413);
    }

    let payload;
    try {
        const rawBody = await request.text();
        if (new TextEncoder().encode(rawBody).byteLength > 12_000) {
            return jsonResponse({ error: "Message trop volumineux." }, 413);
        }
        payload = JSON.parse(rawBody);
    } catch {
        return jsonResponse({ error: "Requête invalide." }, 400);
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return jsonResponse({ error: "Requête invalide." }, 400);
    }

    // Honeypot: answer generically without sending anything when a bot fills it.
    if (cleanText(payload.website, 200)) {
        return jsonResponse({ ok: true });
    }

    const name = cleanText(payload.name, 100);
    const company = cleanText(payload.company, 120);
    const email = cleanText(payload.email, 254);
    const phone = cleanText(payload.phone, 30);
    const message = cleanText(payload.message, 3000);

    if (!name || !company || !emailPattern.test(email) || !message) {
        return jsonResponse({ error: "Certains champs sont invalides." }, 400);
    }

    const requiredSettings = ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "CONTACT_TO"];
    if (requiredSettings.some((key) => !process.env[key])) {
        console.error("Contact form SMTP configuration is incomplete.");
        return jsonResponse({ error: "Service d'envoi indisponible." }, 503);
    }

    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE === "true" || port === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
        connectionTimeout: 8_000,
        greetingTimeout: 8_000,
        socketTimeout: 12_000,
    });

    const sender = process.env.CONTACT_FROM || process.env.SMTP_USER;
    const text = [
        "Nouvelle demande via le formulaire du site",
        "",
        `Nom : ${name}`,
        `Entreprise : ${company}`,
        `Courriel : ${email}`,
        `Téléphone : ${phone || "Non renseigné"}`,
        "",
        "Message :",
        message,
    ].join("\n");

    try {
        await transporter.sendMail({
            from: sender,
            to: process.env.CONTACT_TO,
            replyTo: email,
            subject: `Demande de contact – ${company}`,
            text,
        });
    } catch (error) {
        // Do not log form data or SMTP credentials.
        console.error("Contact email delivery failed:", error?.code || error?.name || "unknown error");
        return jsonResponse({ error: "L'envoi du message a échoué." }, 502);
    }

    return jsonResponse({ ok: true });
};

export const config = {
    path: "/api/contact",
    method: "POST",
};
