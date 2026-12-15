import { db } from "../server/firebaseAdmin.js";

export default async function handler(req, res) {

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {

        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });

    }

    try {

        const { archiveId, code } = req.body || {};

        if (
            typeof archiveId !== "string" ||
            !/^[a-zA-Z0-9_-]{1,50}$/.test(archiveId) ||
            typeof code !== "string" ||
            !code.trim() ||
            code.length > 50
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid request."
            });

        }

        const snapshot = await db
            .collection("secretArchives")
            .doc(archiveId)
            .get();

        if (!snapshot.exists) {

            return res.status(403).json({
                success: false,
                message: "Invalid archive code."
            });

        }

        const archive = snapshot.data();

        const submittedCode = code.trim().toUpperCase();

        const requiredCode = archive.code.trim().toUpperCase();

        if (submittedCode !== requiredCode) {

            return res.status(403).json({
                success: false,
                message: "Invalid archive code."
            });

        }

        return res.status(200).json({

            success: true,

            archiveId: archiveId,

            paragraphs: archive.paragraphs

        });

    } catch (error) {

        console.error("Archive error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve archive."
        });

    }

}