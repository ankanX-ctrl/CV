
import puppeteer from "puppeteer";
import renderResumeHTML from "../utils/resumeTemplate.js";

const generatePDF = async (resume) => {
    let browser;

    try {
        // Generate HTML from resume data
        const html = renderResumeHTML(resume);

        // Launch browser
        browser = await puppeteer.launch({
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox"]
        });

        const page = await browser.newPage();

        // Set HTML content
        await page.setContent(html, {
            waitUntil: "networkidle0"
        });

        // Generate PDF
        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "15mm",
                right: "15mm",
                bottom: "15mm",
                left: "15mm"
            }
        });

        return pdfBuffer;

    } catch (error) {
        console.error("PDF Generation Error:", error);
        throw new Error("Failed to generate PDF");

    } finally {
        if (browser) {
            await browser.close();
        }
    }
};

export default generatePDF;
