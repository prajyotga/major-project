const User= require("../models/user")

module.exports.renderSignupForm= (req,res)=>{
    
res.render("users/signup.ejs")
}



module.exports.signup=async (req, res) => {

    let { username, email, password } = req.body;

    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);
    req.login(registeredUser,(err)=>{
if(err){
    next(err);
}
req.flash("success", "Welcome to Wanderlust!!");
    res.redirect("/listings");
    })

    console.log(registeredUser);

    

}

module.exports.renderLoginForm=(req,res)=>{
    res.render("users/login.ejs")
}

module.exports.login=(req, res) => {
    console.log("LOGIN SUCCESS");
    console.log("redirect from session:",res.locals.redirectUrl)
    const redirectUrl=res.locals.redirectUrl || "/listings"

    delete req.session.redirectUrl;
    res.redirect( redirectUrl);
}


module.exports.logout=(req, res,next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "You are logged out");
    res.redirect("/listings");
  });
  
}