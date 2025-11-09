const express=require("express")
const router=express.Router();
const wrapAsync= require("../utils/wrapAsync.js")
const {listingSchema,reviewSchema}=require("../schema.js")
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,isOwner}=require("../middleware.js")
const Review=require("../models/reviews.js")
const multer=require('multer')
const {storage}=require("../cloudConfig.js")
const upload=multer({storage})


const validateListing =(req,res,next)=>{
 let {error}= listingSchema.validate(req.body)

  if(error){
    let errMsg =error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else{
    next(); 
  }
}
// All listings
router.get("/", async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
});

// Create new listing (form)
router.get("/newlisting",isLoggedIn, (req, res) => {
  
  res.render("listings/new.ejs");
});

// Single listing details
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).populate({path: "reviews",populate:"author"}).populate("owner");
  if(!listing){
    req.flash("error","Listing you requested does not exist")
    res.redirect("/home");
  }
  res.render("listings/Singlelist.ejs", { listing });
});


// Create new listing (submit form)
router
.post("/",upload.single('listing[image]'), wrapAsync(async (req, res) => {
  let url=req.file.path;
  let filename=req.file.filename;
  console.log(url,filename)
  const newListing = new Listing(req.body.listing);
  newListing.image={url,filename}
  newListing.owner=req.user._id
  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/home");
}));


//  Edit page
router.get("/:id/edit", isLoggedIn,async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
  res.render("listings/edit.ejs", { listing });
});

// Update listing
router.patch("/:id",
  isLoggedIn,isOwner,
  validateListing,
 wrapAsync(async(req,res)=>{
const {id}=req.params()
await Listing.findByIdAndUpdate(id,{...req.body.listing})
req.flash("success","Listing updated!")
res.redirect(`/home/${id}`);
 }))

//delete listing
router.delete("/:id",isLoggedIn,isOwner,async (req,res) =>{
  let {id}=req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  
 
  res.redirect("/home")
})

module.exports=router;