const { Router } = require("express");
const { userModel, purchasesModel, courseModel } = require("../db");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")
const { USER_PASSWORD } = require("../Config");
const { userMiddleWare } = require("../Middleware/user");

const userRouter = Router();
userRouter.post("/signup", async function (req, res) {
  try {
    const requiredBody = z.object({
      email: z.string().min(8).max(30).email(),
      password: z.string().min(8).max(40),
      firstName: z.string().min(3).max(100),
      lastName: z.string().min(3).max(100),
    });

    const ParseDataWithSuccess = requiredBody.safeParse(req.body);
    if (!ParseDataWithSuccess.success){
      return res.status(400).json({
        msg: "Incorrect Format",
        error: ParseDataWithSuccess.error.errors,
      });
    }

    const { email, password, firstName, lastName } = req.body;

    const existingUser = await userModel.findOne({email});
    if(existingUser){
      res.status(409).json({
        message: "User Already Exists."
      })
    }

    const hashedPassword = await bcrypt.hash(password, 5);
    console.log(hashedPassword);

    await userModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName
    });

    res.status(201).json({
      message: "You are signed up successfully, please signin",
    });

  } catch (e) {
    console.log(e);
    res.status(500).json({
      message: "An Error occured while signing up",
    });
  }
});

userRouter.post("/signin", async (req, res) => {

    const { email, password } = req.body;

try {      
      const user = await userModel.findOne({
          email,
      })

      if(!user){
        return res.status(403).json({
          message: "User not found. Please sign up first."
        })
      }

      const passwordMatch = await bcrypt.compare(password, user.password);

      if(!passwordMatch){
        return res.status(403).json({
          message: "Incorrect Credentials!"
        })
      }

      
          const token = jwt.sign({
              id: user._id
          },USER_PASSWORD,{expiresIn: "24h"})

          res.json({
            message: "You are signed in successfully!",
            token: token
          })
     }     
    catch(e){
      console.log(e);
        res.status(500).json({ message: "Error during sign in" });
    }
});

userRouter.get("/purchases", userMiddleWare, async (req, res) => {
  const userId = req.userId;
  // const courseId = req.body.courseId;

  const purchases = await purchasesModel.find({
    userId
  })

  const courseData = await courseModel.find({
    _id: {$in: purchases.map(x => x.courseId)}
  })


  res.json({
    purchases,
    courseData
  });
});

module.exports = {
  userRouter: userRouter,
};
