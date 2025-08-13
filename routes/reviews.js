const express=require('express');
const router= express.Router({ mergeParams:true});
const catchasync=require('../utils/catchasync')
const ExpressError=require('../utils/expresserror');


const {reviewSchema}=require('../schemas.js');
const Campground=require('../models/campground')
const {validatereview,isloggedin,isreviewauthor}=require('../middileware')
const review=require('../controllers/review.js')




// review
router.post('/',isloggedin,validatereview,catchasync(review.createreview))


router.delete('/:reviewId',isloggedin,isreviewauthor,catchasync(review.deletereview))

module.exports=router;

