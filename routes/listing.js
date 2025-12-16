const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("../schema.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,isOwner,validateListing}=require("../middlewares.js");
const listingController=require("../controllers/listing.js")
const multer  = require('multer')
const {storage}=require("../cloudConfig.js")
const upload = multer({ storage})


router
.route("/")
.get( wrapAsync(listingController.index))    //index rote

// NEW
router.get("/new", isLoggedIn,listingController.renderNewForm);

router.post("/create",isLoggedIn, upload.single('listing[image]'),validateListing,wrapAsync(listingController.createListing)); //create route

 
router
.route("/:id")
.get( wrapAsync(listingController.showListing))  //show route
.put(
  isLoggedIn,
  isOwner,
   upload.single('listing[image]'),
   validateListing,
   wrapAsync(listingController.updateListing))// update route
.delete( isLoggedIn,isOwner, wrapAsync(listingController.destroyListing));//delete










// EDIT
router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(listingController.renderEditForm));






module.exports= router;