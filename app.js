if(process.env.NODE_ENV !="production"){
  require('dotenv').config()
}



const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session= require("express-session");
const MongoStore = require('connect-mongo').default;
const flash= require("connect-flash");
const passport= require("passport");
const LocalStrategy= require("passport-local");
const User= require("./models/user.js");



const listingsRouter= require("./routes/listing.js");
const reviewsRouter =require("./routes/review.js");
const userRouter= require("./routes/user.js");



const dbUrl= process.env.ATLASDB_URL;
console.log("DB URL:", process.env.ATLASDB_URL);

async function main() {
  await mongoose.connect(dbUrl);
  console.log("Database connected");

  const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
}

main().catch(err => {
  console.log("DB CONNECTION ERROR:", err);
});

// ---------------- MIDDLEWARE ----------------
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const store=new  MongoStore({
 
  mongoUrl:dbUrl,
  crypto:{
    secret:process.env.SECRET,
    
  },
  touchAfter:24*3600,
})

store.on("error",(err)=>{
  console.log("error in mongo session store",err);
})

const sessionOptions={
   store,
  secret:process.env.SECRET,
  resave:false,
 saveUninitialized: false,
  cookie:{
    expires:Date.now() + 7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true,
  }
}




app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

// Remove any previous LocalStrategy require at the top if it exists
passport.use(new LocalStrategy(User.authenticate()));
console.log("createStrategy:", User.createStrategy);



passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Add this debug line
console.log("Passport strategies:", Object.keys(passport._strategies));

app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.currUser=req.user;
  next();
})

// app.get("/demouser",async(req,res)=>{
// let fakeUser= new User({
//   email:"abc@gmail.com",
//   username:"prajyot"

  
// })
// let registeredUser= await User.register(fakeUser,"helloworld"); 
// res.send(registeredUser);
// })

// ---------------- ROUTES ----------------

// Home Route (ALWAYS ABOVE wildcard)
app.get("/", (req, res) => {
  res.send("hi i am working");
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter)

// ---------------- 404 HANDLER (WILDCARD) ----------------
// This MUST be after all real routes
app.use((req, res, next) => {
  next(new ExpressError( "Page not found",404));
});



app.use((err, req, res, next) => {
  console.error("REAL ERROR:", err);   // <--- ADD THIS
  next(err);
});
// ---------------- GLOBAL ERROR HANDLER ----------------
// This MUST be last middleware
app.use((err, req, res,next) => {
  const { statusCode = 500 } = err;
  if (!err.message) err.message = "Something went wrong!";
  // res.status(statusCode).send(err.message);
  res.status(statusCode).render("error.ejs",{message:err.message});

});

// ---------------- SERVER ----------------
