import { fileTypeFromBuffer } from "file-type";
import yauzl from "yauzl";

const validateDocx = (buffer) => {
    return new Promise((resolve, reject) => {
        yauzl.fromBuffer(
            buffer,
            { lazyEntries: true },
            (error, zipfile) => {
                if (error) return resolve(false);

                let hasContentTypes = false;
                let hasWordDocument = false;
                let contentTypesValid = false;
                let entryCount = 0;

                zipfile.on("error", () => resolve(false));

                zipfile.on("entry", (entry) => {
                    entryCount++;

                    if (entryCount > 1000 || entry.uncompressedSize > 10 * 1024 * 1024) {
                        zipfile.close();
                        return resolve(false);
                    }

                    if (entry.fileName === "[Content_Types].xml") {
                        hasContentTypes = true;

                        zipfile.openReadStream(entry, (err, stream) => {
                            if (err) {
                                zipfile.close();
                                return resolve(false);
                            }

                            let content = "";

                            stream.on("data", (chunk) => {
                                content += chunk.toString();
                            });

                            stream.on("end", () => {
                                contentTypesValid =
                                    content.includes(
                                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
                                    );

                                zipfile.readEntry();
                            });
                        });

                        return;
                    }

                    if (entry.fileName === "word/document.xml") {
                        hasWordDocument = true;
                    }

                    zipfile.readEntry();
                });

                zipfile.on("end", () => {
                    resolve(
                        hasContentTypes &&
                        hasWordDocument &&
                        contentTypesValid
                    );
                });

                zipfile.readEntry();
            }
        );
    });
};

const validateFileSignature = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a file"
            });
        }

        const extension = req.file.originalname
            .split(".")
            .pop()
            .toLowerCase();

        // DOCX validation
        if (extension === "docx") {
            if (
                req.file.mimetype !==
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid DOCX MIME type"
                });
            }

            const valid = await validateDocx(req.file.buffer);

            if (!valid) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid DOCX file structure"
                });
            }

            return next();
        }

        // Legacy DOC is not supported yet
        if (extension === "doc") {
            return res.status(400).json({
                success: false,
                message: "Legacy DOC files are not supported yet. Please upload DOCX or PDF."
            });
        }

        // Other supported formats
        const detectedType = await fileTypeFromBuffer(req.file.buffer);

        if (!detectedType || detectedType.mime !== req.file.mimetype) {
            return res.status(400).json({
                success: false,
                message: "File content and MIME type do not match"
            });
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/pdf"
        ];

        if (!allowedTypes.includes(detectedType.mime)) {
            return res.status(400).json({
                success: false,
                message: "Unsupported file content"
            });
        }

        next();

    } catch (error) {
        next(error);
    }
};

export default validateFileSignature;