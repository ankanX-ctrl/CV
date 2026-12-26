import Template from "../models/template.model.js";

// Get all available templates
export const getTemplates = async (req, res) => {
    try {
        const templates = await Template.find({
            isActive: true
        }).sort({ sortOrder: 1 });

        res.status(200).json({
            success: true,
            count: templates.length,
            templates
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get template by ID
export const getTemplateById = async (req, res) => {
    try {
        const template = await Template.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!template) {
            return res.status(404).json({
                success: false,
                message: "Template not found"
            });
        }

        res.status(200).json({
            success: true,
            template
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};