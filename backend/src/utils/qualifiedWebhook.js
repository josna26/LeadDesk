const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sendQualifiedLeadWebhook = async (lead) => {
    const webhookUrl = process.env.QUALIFIED_WEBHOOK_URL;

    if (!webhookUrl) {
        console.warn("Qualified-lead webhook URL is not configured.");
        return;
    }

    const payload = {
        event: "lead.qualified",
        timestamp: new Date().toISOString(),
        data: {
            id: lead._id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            company: lead.company,
            budget: lead.budget,
            message: lead.message,
            status: lead.status,
            createdAt: lead.createdAt,
        },
    };

    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const response = await fetch(webhookUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(process.env.QUALIFIED_WEBHOOK_SECRET
                        ? {
                              "x-leaddesk-webhook-secret":
                                  process.env.QUALIFIED_WEBHOOK_SECRET,
                          }
                        : {}),
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(10000),
            });

            if (!response.ok) {
                throw new Error(`Webhook returned HTTP ${response.status}`);
            }

            console.log(
                `Qualified-lead webhook delivered successfully (attempt ${attempt}).`
            );

            return;
        } catch (error) {
            console.error(
                `Webhook delivery attempt ${attempt}/${maxAttempts} failed:`,
                error.message
            );

            if (attempt < maxAttempts) {
                await delay(1000 * 2 ** (attempt - 1));
            }
        }
    }

    console.error(
        `Qualified-lead webhook delivery failed after ${maxAttempts} attempts.`
    );
};

module.exports = sendQualifiedLeadWebhook;