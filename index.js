require('dotenv').config()
const express = require("express");
const mongoose = require("mongoose");

const { userRouter } = require("./Routes/user")
const { courseRouter } = require("./Routes/course");
const { adminRouter } = require("./Routes/admin");
// const {userModel, adminModel, courseModel, purchasesModel} = require("./db")
const app = express();
app.use(express.json());

app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/course", courseRouter);

// createUserRoutes(app);
// createCourseRoutes(app);
async function main(){
    await mongoose.connect(process.env.MONGO_URL)
    app.listen(3000)
    console.log("listening on port 3000");
}
main();