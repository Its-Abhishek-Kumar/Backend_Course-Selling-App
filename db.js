const express = require("express")
const mongoose = require("mongoose")
console.log("Connecting to DB");

const Schema = mongoose.Schema
const ObjectId = mongoose.Types.ObjectId

const userSchema = new Schema({
    email: { type: String, unique: true},
    password: String,
    firstName: String,
    lastName: String
})

const adminSchema = new Schema({
    email: {type: String, unique: true},
    password: String,
    firstName: String,
    lastName: String
})

const purchasesSchema = new Schema({
    userId: ObjectId,
    courseId: ObjectId
})

const coursesSchema = new Schema({
    title: String,
    description: String,
    price: Number,
    imageUrl: String,
    creatorId: ObjectId
})

const userModel = mongoose.model("user", userSchema);
const adminModel = mongoose.model("admin", adminSchema);
const courseModel = mongoose.model("course", coursesSchema);
const purchasesModel = mongoose.model("purchases", purchasesSchema)

module.exports = {
    userModel,
    adminModel,
    courseModel,
    purchasesModel
}