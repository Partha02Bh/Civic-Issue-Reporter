// import { Request, Response } from "express";
// import { IssueModel } from "../models/issue.model";
// import { MultimediaModel } from "../models/multimedia.model";

// export const createIssue = async (
//   req: Request,
//   res: Response
// ): Promise<void> => {
//   try {
//     console.log("req.body:", req.body);
//     console.log("req.files:", req.files);
//     const files = (req.files as Express.Multer.File[]) || [];

//     const { title = "Untitled", description, location, issueType } = req.body;
//     // location stuff

//     // let parsedLocation = location;
//     // if (typeof location === "string") {
//     //   try {
//     //     parsedLocation = JSON.parse(location);
//     //   } catch {
//     //     res.status(400).json({ message: "Invalid location JSON format" });
//     //     return;
//     //   }
//     // }
//     let parsedLocation: any;

// if (typeof location === "string") {
//   try {
//     parsedLocation = JSON.parse(location);
//   } catch (err) {
//     console.error("Failed to parse location:", location);
//     res.status(400).json({ message: "Invalid location JSON format" });
//     return;
//   }
// } else if (typeof location === "object" && location !== null) {
//   parsedLocation = location;
// } else {
//   res.status(400).json({ message: "Location is missing or invalid" });
//   return;
// }

//     if (
//       !title ||
//       !description ||
//       !parsedLocation ||
//       !parsedLocation.latitude ||
//       !parsedLocation.longitude ||
//       !issueType
//     ) {
//       res.status(400).json({ message: "Please fill all the required fields " });
//       return;
//     }

//     const existingIssue = await IssueModel.findOne({ title });
//     if (existingIssue) {
//       res
//         .status(400)
//         .json({ message: " Issue with this title already exists" });
//       return;
//     }

//     const issue = await IssueModel.create({
//       citizenId: (req as any).citizenId, // Adapt as per your auth
//       issueType,
//       title,
//       description,
//       location: parsedLocation,
//       status: "Reported",
//       multimediaId: (req as any).multimediaId,
//     });

//     const mediaDocs = await Promise.all(
//       files.map((file) =>
//         MultimediaModel.create({
//           issueID: issue._id,
//           fileType: file.mimetype.startsWith("video") ? "video" : "image",
//           url: file.path,
//           filename: file.originalname,
//         })
//       )
//     );
//     console.log("Response body:", {
//       message: "Issue created",
//       media: mediaDocs,
//     });

//     res.status(200).json({ message: "Issue created", issue, media: mediaDocs });
//   } catch (error) {
//     console.error("Error creating issue:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

// export const getIssues = async (req: Request, res: Response) => {
//   try {
//     const issues = await IssueModel.find({})
//       .populate("citizenId", "fullName")
//       .lean();

//     const issuesWithMedia = await Promise.all(
//       issues.map(async (issue) => {
//         const media = await MultimediaModel.find({ issueID: issue._id });
//         return {
//           _id: issue._id,
//           title: issue.title,
//           description: issue.description,
//           type: issue.issueType,
//           location: issue.location, //  send only address
//           reportedBy: (issue.citizenId as any)?.fullName || "Anonymous",
//           reportedAt: issue.createdAt,
//           image: media.length > 0 ? media[0].url : null,
//           status: issue.status,
//         };
//       })
//     );

//     res.json({ issues: issuesWithMedia });
//   } catch (err) {
//     console.error("Error fetching issues:", err);
//     res.status(500).json({
//       message: "Something went wrong",
//     });
//   }
// };




import { Request, Response } from "express";
import { IssueModel } from "../models/issue.model";
import { MultimediaModel } from "../models/multimedia.model";
import path from "path";

export const createIssue = async (
  req: Request,
  res: Response
): Promise<Response | void> => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    const { title, description, location, issueType } = req.body;

    // 🟢 Debugging
    console.log("=== CREATE ISSUE DEBUG ===");
    console.log("req.body:", req.body);
    console.log("req.files:", req.files);
    console.log("req.citizenId:", (req as any).citizenId);
    console.log("req.role:", (req as any).role);
    console.log("Authorization header:", req.headers.authorization);

    // Parse location if it comes as JSON string
    let parsedLocation: any;
    if (typeof location === "string") {
      try {
        parsedLocation = JSON.parse(location);
      } catch (err) {
        return res.status(400).json({ message: "Invalid location JSON format" });
      }
    } else {
      parsedLocation = location;
    }

    // Validate required fields
    console.log("Validation check:");
    console.log("- title:", title, title ? "✓" : "✗");
    console.log("- description:", description, description ? "✓" : "✗");
    console.log("- parsedLocation:", parsedLocation);
    console.log("- latitude:", parsedLocation?.latitude, parsedLocation?.latitude ? "✓" : "✗");
    console.log("- longitude:", parsedLocation?.longitude, parsedLocation?.longitude ? "✓" : "✗");
    console.log("- issueType:", issueType, issueType ? "✓" : "✗");
    
    if (
      !title ||
      !description ||
      !parsedLocation ||
      !parsedLocation.latitude ||
      !parsedLocation.longitude ||
      !issueType
    ) {
      console.log("❌ Validation failed - missing required fields");
      return res.status(400).json({ message: "Please fill all the required fields" });
    }
    
    console.log("✅ All validation checks passed");

    // Check duplicate issue title
    const existingIssue = await IssueModel.findOne({ title });
    if (existingIssue) {
      return res.status(400).json({ message: "Issue with this title already exists" });
    }

    // Create issue
    const issue = await IssueModel.create({
      citizenId: (req as any).citizenId, // comes from auth middleware
      issueType,
      title,
      description,
      location: parsedLocation,
      status: "Reported",
    });

    // Save media files
    const mediaDocs = await Promise.all(
      files.map((file) => {
        // Handle both Cloudinary and local storage
        let fileUrl = file.path;
        
        // If using local storage, create a proper URL
        if (file.path && !file.path.startsWith('http')) {
          fileUrl = `/uploads/${path.basename(file.path)}`;
        }
        
        return MultimediaModel.create({
          issueID: issue._id,
          fileType: file.mimetype.startsWith("video") ? "video" : "image",
          url: fileUrl,
          filename: file.originalname,
        });
      })
    );

    console.log("Issue created successfully:", { issue, media: mediaDocs });

    return res.status(200).json({ message: "Issue created", issue, media: mediaDocs });
  } catch (error) {
    console.error("Error creating issue:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const getIssues = async (req: Request, res: Response) => {
  try {
    const issues = await IssueModel.find({})
      .populate("citizenId", "fullName")
      .lean();

    const issuesWithMedia = await Promise.all(
      issues.map(async (issue) => {
        const media = await MultimediaModel.find({ issueID: issue._id });
        return {
          _id: issue._id,
          title: issue.title,
          description: issue.description,
          type: issue.issueType,
          location: issue.location, //  send only address
          reportedBy: (issue.citizenId as any)?.fullName || "Anonymous",
          reportedAt: issue.createdAt,
          image: media.length > 0 ? media[0].url : null,
          status: issue.status,
        };
      })
    );

    res.json({ issues: issuesWithMedia });
  } catch (err) {
    console.error("Error fetching issues:", err);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};