const express = require("express");
const router = express.Router();
const User =require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport= require("passport");
const {saveRedirectUrl}=require("../middlewares.js");
const userController= require("../controllers/user.js")


router
.route("/signup")
.get(userController.renderSignupForm)///RENDER SIGNUP FORM
.post( wrapAsync(userController.signup))//POST SIGNUP FORM

router
.route("/login")
.get(saveRedirectUrl,userController.renderLoginForm)
.post(
     
passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),

userController.login)




//LOGOUT

router.get("/logout", userController.logout);


module.exports=router;