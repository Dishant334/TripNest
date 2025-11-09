const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync= require("../utils/wrapAsync.js")
const ExpressError = require("../utils/ExpressError.js");
const {reviewSchema}=require("../schema.js")
const {listingSchema}=require("../schema.js")
const Review=require("../models/reviews.js")
const Listing=require("../models/listing.js")

const validateReview = (req,res,next)=>{
   let {error}= reviewSchema.validate(req.body)

  if(error){
    let errMsg =error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else{
    next(); 
  }
}


//reviews
router .post("/",validateReview,wrapAsync(async (req,res)=>{
  let {id}=req.params;
let listing= await Listing.findById(id)
let newReview = new Review(req.body.review)

listing.reviews.push(newReview)

await newReview.save();
await listing.save();

res.redirect(`/home/${listing._id}`)
}))

//delete review
router .delete("/:reviewId", wrapAsync(async(req,res)=>{
  let {id,reviewId}=req.params;
  await Listing.findByIdAndUpdate(id,{$pull : {reviews:reviewId}})
 await Review.findByIdAndDelete(reviewId)
  req.flash("success","Listing deleted")
 res.redirect(`/home/${id}`)
}))

module.exports=router;