if(process.env.NODE_ENV!="production"){
require("dotenv").config()
}
const express = require("express");
const app = express();
const mongoose = require("mongoose"); 
const path = require("path");
const methodOverride = require("method-override"); 
const ejsMate=require("ejs-mate")

const home=require('./routes/listing.js')
const reviews=require('./routes/reviews.js')
const user=require("./routes/user.js")

const session=require("express-session")
const flash=require("connect-flash")
const passport=require("passport")
const LocalStrategy=require("passport-local")
const User=require("./models/user.js")


async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}
main()
  .then(() => console.log("connected to db"))
  .catch((err) => console.log(err));



app.listen(8080, () => {
  console.log("server is listening to port : 8080");
});

app.get("/", (req, res) => {
  console.log("hi, I am root");
});

const sessionOptions = {
  secret: "mysuperSecret",
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires:Date.now() +7*24*60*60*1000,
    maxAge: 7*24*60*60*1000,
    httpOnly:true,
  }
}


app.use(session(sessionOptions))
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
res.locals.success=req.flash("success");
res.locals.error=req.flash("error")
res.locals.currentUser=req.user;
next();
})

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate)

 
app.use("/home",home);
app.use("/home/:id/reviews",reviews)
app.use("/",user);

 

//error
app.use((error,req,res,next) =>{
  res.render("error.ejs",{error});
})  

