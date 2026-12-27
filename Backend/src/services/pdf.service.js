import puppeteer from "puppeteer";
import renderResumeHTML from "../utils/resumeTemplate.js";

const generatePDF = async (resume) => {
    let browser;

    try {
        const html = renderResumeHTML(resume);

        browser = await puppeteer.launch({
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox"]
        });

        const page = await browser.newPage();

        await page.setViewport({
            width: 794,
            height: 1123,
            deviceScaleFactor: 2
        });

        await page.setContent(html, {
            waitUntil: "networkidle0",
            timeout: 20000
        }).catch(async () => {
            // Fallback if an external image URL stalls networkidle0
            await page.setContent(html, { waitUntil: "domcontentloaded" });
        });

        await page.emulateMediaType("print");

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            preferCSSPageSize: true,
            displayHeaderFooter: false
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
