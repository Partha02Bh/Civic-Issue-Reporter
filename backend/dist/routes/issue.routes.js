"use strict";
// import { Router, Request, Response, NextFunction } from "express";
// import { upload } from "../middlerware/upload.middleware";
// import { createIssue, getIssues } from "../controllers/issues.controllers";
// import { authMiddleware } from "../middlerware/auth.middleware";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// const router = Router();
// router.post(
//   "/citizen/create-issue",
//   authMiddleware,
//   (req: Request, res: Response, next: NextFunction) => {
//     upload.array("files", 10)(req, res, (err) => {
//       console.log("Upload middleware callback");
//       if (err) {
//         console.error("=== UPLOAD ERROR ===");
//         console.error("Error type:", typeof err);
//         console.error("Error:", err);
//         console.error("Error message:", err?.message);
//         return res
//           .status(400)
//           .json({ message: "Upload failed", error: err.message });
//       }
//       console.log("Upload successful, proceeding to controller");
//       next();
//     });
//   },
//   createIssue
// );
// router.get("/all-issues", authMiddleware, getIssues);
// export default router;
const express_1 = require("express");
const upload_middleware_1 = require("../middlerware/upload.middleware");
const issues_controllers_1 = require("../controllers/issues.controllers");
const auth_middleware_1 = require("../middlerware/auth.middleware");
const router = (0, express_1.Router)();
router.post("/citizen/create-issue", auth_middleware_1.authMiddleware, (req, res, next) => {
    upload_middleware_1.upload.array("files", 10)(req, res, (err) => {
        console.log("Upload middleware callback");
        if (err) {
            console.error("=== UPLOAD ERROR ===");
            console.error("Error type:", typeof err);
            console.error("Error:", err);
            console.error("Error message:", err === null || err === void 0 ? void 0 : err.message);
            return res
                .status(400)
                .json({ message: "Upload failed", error: err.message });
        }
        console.log("Upload successful, proceeding to controller");
        next();
    });
}, 
// ✅ Wrap controller
(req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, issues_controllers_1.createIssue)(req, res);
}));
router.get("/all-issues", auth_middleware_1.authMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, issues_controllers_1.getIssues)(req, res);
}));
exports.default = router;
