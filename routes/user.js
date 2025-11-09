const express=require("express");
const router=express.Router();
const User=require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport=require("passport");
const { saveRedirectUrl } = require("../middleware.js");

//signup
router.get("/signup",(req,res)=>{
    res.render("users/signup.ejs")
})

router.post("/signup",wrapAsync(async(req,res)=>{
    try{
    let{username,email,password}=req.body;
    let newUser= new User({email,username});
    const registeredUser=await User.register(newUser,password);
    console.log(registeredUser);
    req.login(registeredUser,(err)=>{
        if(err){
            next(err)
        }
        req.flash("success","Welcome to Tripnest")
        res.redirect("/home")
    })
    }catch(e){
         req.flash("error",e.message);
         res.redirect("/signup")
    }
}));


//login
router.get("/login",(req,res)=>{
    res.render("users/login.ejs");
})


router.post("/login",saveRedirectUrl,passport.authenticate("local",{failureRedirect:'/login',failureFlash:true}),async(req,res)=>{
 req.flash("success","Welcome to TripNest")
 let redirectUrl=res.locals.redirectUrl || "/home";
 res.redirect(redirectUrl)
})
//logout
router.get("/logout",(req,res)=>{
    req.logout( (err)=>{
        if(err){
            next(err)
        }
        req.flash("success","you are logged out!")
    })
})

module.exports =router;
