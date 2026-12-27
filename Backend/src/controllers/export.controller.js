
import Resume from "../models/resume.model.js";
import generatePDF from "../services/pdf.service.js";
import generateDOCX from "../services/docx.service.js";

// Export resume as PDF
export const exportResumePDF = async (req, res) => {
    try {
        const { id } = req.params;

        // Find resume belonging to logged-in user
        const resume = await Resume.findOne({
            _id: id,
            userId: req.user._id
        }).lean();

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        // Generate PDF
        const pdfBuffer = Buffer.from(await generatePDF(resume));

        // Send PDF to browser
        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${encodeURIComponent(
                resume.title || "resume"
            )}.pdf"`
        );

        res.setHeader("Content-Length", pdfBuffer.length);

        return res.send(pdfBuffer);

    } catch (error) {
        console.error("PDF Export Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const exportResumeDOCX = async (req, res) => {
    try {
        const { id } = req.params;

        const resume = await Resume.findOne({
            _id: id,
            userId: req.user._id
        }).lean();

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        const docxBuffer = await generateDOCX(resume);

        const fileName = `${resume.title || "resume"}.docx`;

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${encodeURIComponent(fileName)}"`
        );

        res.setHeader("Content-Length", docxBuffer.length);

        return res.send(docxBuffer);

    } catch (error) {
        console.error("DOCX Export Error:", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to generate Word document"
        });
    }
};