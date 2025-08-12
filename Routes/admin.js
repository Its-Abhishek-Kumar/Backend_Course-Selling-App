const { Router } = require("express");
const adminRouter = Router();
const { adminModel } = require("../db");
const { courseModel } = require('../db')
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { ADMIN_PASSWORD } = require("../Config")
const { adminMiddleWare } = require("../Middleware/admin")

adminRouter.post("/signup", async function (req, res) {

  try {
    const requiredBody = z.object({
        email: z.string().min(10).max(100).email(),
        password: z.string().min(6).max(100),
        firstName: z.string().min(3).max(100),
        lastName: z.string().min(3).max(100),
      });

      const parseDataWithSuccess = requiredBody.safeParse(req.body);
      if (!parseDataWithSuccess.success) {
        return res.status(400).json({
          msg: "Invalid Format",
          error: parseDataWithSuccess.error.errors,
        });
      }

      const { email, password, firstName, lastName } = req.body;
      const existingUser = await adminModel.findOne({email});

      if(existingUser){
        res.status(409).json({
          message: "User already exits."
        })
      }
      
      const hashedPassword = await bcrypt.hash(password, 5);

      console.log(hashedPassword);

      await adminModel.create({
        email: email,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName,
      });

      res.json({
        message: "You singed up successfully, please sign in",
      });
    } 
    catch(e) {
      console.log(e);
      res.status(500).json({
        message: "An error occured while signing up."
      })
    }
});

adminRouter.post("/signin", async (req, res) => {
  try {    
    const signinSchema = z.object({
        email: z.string().min(9).max(100).email(),
        password: z.string().min(6).max(100),
      });

      const parseResult = signinSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          message: "Invalid Input",
          error: parseResult.error.errors,
        });
      }

      const { email, password } = req.body;
      // const normalizedEmail = email.toLowerCase();

      const admin = await adminModel.findOne({
        email: email,
      });

      if (!admin) {
        return res.status(401).json({
          message: "Account does not found, Please sign up first!",
        });
      }

      const isPasswordCorrect = await bcrypt.compare(password, admin.password);
      if (!isPasswordCorrect) {
        return res.status(403).json({
          message: "Incorrect Password!",
        });
      }

      if (admin) {
        const token = jwt.sign(
          {
            id: admin._id,
          },
          ADMIN_PASSWORD, {expiresIn: "24h"}
        );
        res.json({
          message: "You are signed in successfully!",
          token: token,
        });
      }
    } catch(e){
      console.log(e);
      res.status(409).json({
        message: "An error occured while signin in"
      })
      
    }
});

adminRouter.post("/course", adminMiddleWare, async (req, res) => {
    const adminId = req.userId;

    const { title, description, price, ImageUrl } = req.body;

    const course = await courseModel.create({
      title: title,
      description: description,
      price: price,
      ImageUrl: ImageUrl,
      creatorId: adminId
    })

    res.json({
      message: "Course Created!",
      courseId : course._id
    })

});

adminRouter.put("/course", adminMiddleWare, async (req, res) => {
    const adminId = req.userId;
    const { title, description, price, ImageUrl, courseId } = req.body;

    const course = await courseModel.updateOne({
      _id : courseId,
      creatorId : adminId,
    },{
      title: title,
      description: description,
      price: price,
      ImageUrl: ImageUrl,
    })

    res.json({
      message: "Course Updated.",
      courseId: course._id
    })
});

adminRouter.get("/course/bulk",adminMiddleWare, async (req, res) => {
    adminId = req.userId;
    const courses = await courseModel.find({
      creatorId: adminId
    })

    res.json({
      message: "Your all courses.",
      courses
    })
});

module.exports = {
  adminRouter: adminRouter,
};
