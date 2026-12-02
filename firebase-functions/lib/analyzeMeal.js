"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeMeal = void 0;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const firestore_1 = require("firebase-admin/firestore");
const admin_1 = require("./admin");
const http_1 = require("./http");
const entitlements_1 = require("./entitlements");
const prompts_1 = require("./prompts");
const lovableApiKey = (0, params_1.defineSecret)("LOVABLE_API_KEY");
const allowedGoals = new Set(["lose", "maintain", "gain"]);
function parseResult(content) {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start < 0 || end <= start)
        throw new Error("invalid_ai_json");
    const result = JSON.parse(content.slice(start, end + 1));
    if (!["meal", "ingredients"].includes(result.type))
        throw new Error("invalid_ai_result");
    for (const field of ["estimated_calories", "protein_g", "carbs_g", "fat_g"]) {
        if (!Number.isFinite(result[field]) || result[field] < 0)
            throw new Error("invalid_ai_nutrition");
    }
    return result;
}
exports.analyzeMeal = (0, https_1.onRequest)({
    secrets: [lovableApiKey],
    timeoutSeconds: 120,
    memory: "512MiB",
    maxInstances: 10,
}, async (req, res) => {
    if ((0, http_1.setCors)(req, res))
        return;
    if (req.method !== "POST") {
        res.status(405).json({ error: "method_not_allowed" });
        return;
    }
    try {
        const user = await (0, http_1.requireUser)(req, res);
        if (!user)
            return;
        if (!(await (0, entitlements_1.hasActiveEntitlement)(user.uid))) {
            res.status(403).json({ error: "subscription_expired" });
            return;
        }
        if (!(await (0, http_1.checkDistributedRateLimit)(user.uid, "analyze-meal", 10))) {
            res.status(429).json({ error: "rate_limit_exceeded" });
            return;
        }
        const { imageBase64, goal = "maintain", additionalIngredients = "" } = req.body || {};
        if (typeof imageBase64 !== "string" || imageBase64.length < 100 || imageBase64.length > 7_000_000) {
            res.status(400).json({ error: "invalid_image_or_too_large" });
            return;
        }
        if (!allowedGoals.has(goal) || typeof additionalIngredients !== "string" || additionalIngredients.length > 500) {
            res.status(400).json({ error: "invalid_analysis_context" });
            return;
        }
        const imageMatch = imageBase64.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\r\n]+)$/);
        const base64 = imageMatch ? imageMatch[2] : imageBase64;
        const extension = imageMatch?.[1] === "png" ? "png" : imageMatch?.[1] === "webp" ? "webp" : "jpg";
        if (!base64 || !/^[A-Za-z0-9+/=\r\n]+$/.test(base64)) {
            res.status(400).json({ error: "invalid_image_encoding" });
            return;
        }
        const imageBuffer = Buffer.from(base64, "base64");
        if (imageBuffer.length < 100 || imageBuffer.length > 5 * 1024 * 1024) {
            res.status(400).json({ error: "invalid_image_or_too_large" });
            return;
        }
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${lovableApiKey.value()}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "google/gemini-3.8-flash",
                messages: [
                    { role: "system", content: prompts_1.mealAnalysisSystemPrompt },
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: `Objetivo do usuário: ${goal}. Ingredientes adicionais informados: ${additionalIngredients || "nenhum"}. Responda no formato solicitado.`,
                            },
                            { type: "image_url", image_url: { url: `data:image/${extension};base64,${base64}` } },
                        ],
                    },
                ],
            }),
        });
        if (!response.ok) {
            console.error("AI gateway failed", response.status);
            res.status(502).json({ error: "ai_service_unavailable" });
            return;
        }
        const data = await response.json();
        const result = parseResult(data.choices?.[0]?.message?.content || "");
        const imagePath = `${user.uid}/${Date.now()}.jpg`;
        await admin_1.storage.bucket().file(`meal-images/${imagePath}`).save(imageBuffer, {
            contentType: `image/${extension}`,
            metadata: { metadata: { ownerUid: user.uid } },
        });
        const meal = {
            userId: user.uid,
            imagePath,
            goal,
            estimatedCalories: result.estimated_calories,
            proteinG: result.protein_g,
            carbsG: result.carbs_g,
            fatG: result.fat_g,
            confidence: result.confidence ?? null,
            portionSize: result.portion_size ?? null,
            suggestions: {
                description: result.description ?? "",
                items: result.items ?? [],
                whatToEat: result.what_to_eat ?? [],
                whatNotToEat: result.what_not_to_eat ?? [],
                angolanRecipes: result.angolan_recipes ?? [],
                sugarAlert: result.sugar_alert ?? null,
                suggestedRecipes: result.suggested_recipes ?? [],
                additionalIngredients: additionalIngredients || null,
            },
            createdAt: firestore_1.FieldValue.serverTimestamp(),
        };
        const created = await admin_1.db.collection("meals").add(meal);
        res.json({ ...result, id: created.id, imagePath });
    }
    catch (error) {
        console.error("analyzeMeal failed", error instanceof Error ? error.message : "unknown");
        res.status(500).json({ error: "analysis_failed" });
    }
});
//# sourceMappingURL=analyzeMeal.js.map