"use strict";
// import { Request, Response } from "express";
// import { IssueModel } from "../models/issue.model";
// import { MultimediaModel } from "../models/multimedia.model";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIssues = exports.createIssue = void 0;
const issue_model_1 = require("../models/issue.model");
const multimedia_model_1 = require("../models/multimedia.model");
const path_1 = __importDefault(require("path"));
const createIssue = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const files = req.files || [];
        const { title, description, location, issueType } = req.body;
        // 🟢 Debugging
        console.log("=== CREATE ISSUE DEBUG ===");
        console.log("req.body:", req.body);
        console.log("req.files:", req.files);
        console.log("req.citizenId:", req.citizenId);
        console.log("req.role:", req.role);
        console.log("Authorization header:", req.headers.authorization);
        // Parse location if it comes as JSON string
        let parsedLocation;
        if (typeof location === "string") {
            try {
                parsedLocation = JSON.parse(location);
            }
            catch (err) {
                return res.status(400).json({ message: "Invalid location JSON format" });
            }
        }
        else {
            parsedLocation = location;
        }
        // Validate required fields
        console.log("Validation check:");
        console.log("- title:", title, title ? "✓" : "✗");
        console.log("- description:", description, description ? "✓" : "✗");
        console.log("- parsedLocation:", parsedLocation);
        console.log("- latitude:", parsedLocation === null || parsedLocation === void 0 ? void 0 : parsedLocation.latitude, (parsedLocation === null || parsedLocation === void 0 ? void 0 : parsedLocation.latitude) ? "✓" : "✗");
        console.log("- longitude:", parsedLocation === null || parsedLocation === void 0 ? void 0 : parsedLocation.longitude, (parsedLocation === null || parsedLocation === void 0 ? void 0 : parsedLocation.longitude) ? "✓" : "✗");
        console.log("- issueType:", issueType, issueType ? "✓" : "✗");
        if (!title ||
            !description ||
            !parsedLocation ||
            !parsedLocation.latitude ||
            !parsedLocation.longitude ||
            !issueType) {
            console.log("❌ Validation failed - missing required fields");
            return res.status(400).json({ message: "Please fill all the required fields" });
        }
        console.log("✅ All validation checks passed");
        // Check duplicate issue title
        const existingIssue = yield issue_model_1.IssueModel.findOne({ title });
        if (existingIssue) {
            return res.status(400).json({ message: "Issue with this title already exists" });
        }
        // Create issue
        const issue = yield issue_model_1.IssueModel.create({
            citizenId: req.citizenId, // comes from auth middleware
            issueType,
            title,
            description,
            location: parsedLocation,
            status: "Reported",
        });
        // Save media files
        const mediaDocs = yield Promise.all(files.map((file) => {
            // Handle both Cloudinary and local storage
            let fileUrl = file.path;
            // If using local storage, create a proper URL
            if (file.path && !file.path.startsWith('http')) {
                fileUrl = `/uploads/${path_1.default.basename(file.path)}`;
            }
            return multimedia_model_1.MultimediaModel.create({
                issueID: issue._id,
                fileType: file.mimetype.startsWith("video") ? "video" : "image",
                url: fileUrl,
                filename: file.originalname,
            });
        }));
        console.log("Issue created successfully:", { issue, media: mediaDocs });
        return res.status(200).json({ message: "Issue created", issue, media: mediaDocs });
    }
    catch (error) {
        console.error("Error creating issue:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
});
exports.createIssue = createIssue;
const getIssues = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const issues = yield issue_model_1.IssueModel.find({})
            .populate("citizenId", "fullName")
            .lean();
        const issuesWithMedia = yield Promise.all(issues.map((issue) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const media = yield multimedia_model_1.MultimediaModel.find({ issueID: issue._id });
            return {
                _id: issue._id,
                title: issue.title,
                description: issue.description,
                type: issue.issueType,
                location: issue.location, //  send only address
                reportedBy: ((_a = issue.citizenId) === null || _a === void 0 ? void 0 : _a.fullName) || "Anonymous",
                reportedAt: issue.createdAt,
                image: media.length > 0 ? media[0].url : null,
                status: issue.status,
            };
        })));
        res.json({ issues: issuesWithMedia });
    }
    catch (err) {
        console.error("Error fetching issues:", err);
        res.status(500).json({
            message: "Something went wrong",
        });
    }
});
exports.getIssues = getIssues;
