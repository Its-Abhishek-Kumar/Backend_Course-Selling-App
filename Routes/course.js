const { Router } = require("express")
const { userMiddleWare } = require("../Middleware/user");
const { purchasesModel, courseModel } = require("../db");
const courseRouter = Router()

    courseRouter.post("/purchase", userMiddleWare, async(req, res)=>{
        const userId = req.userId;
        const courseId = req.body.courseId;

        const purchases = await purchasesModel.create({
            userId,
            courseId
        })

        res.json({
            message: "You have successfully bought the course.",
            // purchases
        })
    })
    
    courseRouter.get("/preview", async (req, res)=>{
        const courses = await courseModel.find({})
        res.json({
            message: "Courses Available",
            courses
        })
    })

module.exports = {
    courseRouter: courseRouter
}