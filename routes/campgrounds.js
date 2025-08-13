const express=require('express');
const router= express.Router();
const catchasync=require('../utils/catchasync');
const ExpressError=require('../utils/expresserror');
const {campgroundSchema}=require('../schemas.js');
const {isloggedin,isauthor,validatecampground}=require('../middileware')
const campgrounds=require('../controllers/campgrounds')
const multer=require('multer');

const {storage}=require('../cloudinary');
const upload=multer({storage}); 


//index
router.get('/',catchasync(campgrounds.index))
//new campground
router.get('/new',isloggedin,campgrounds.rendernewform)
router.post('/',isloggedin,upload.array('image'),validatecampground,catchasync(campgrounds.createcampground))

//show campgound location
router.get('/:id',catchasync(campgrounds.show));


//edit
router.get('/:id/edit',isloggedin,isauthor,catchasync(campgrounds.rendereditform))
router.put('/:id',isloggedin,isauthor,upload.array('image'),validatecampground, catchasync(campgrounds.updatecampground))
//delete
router.delete('/:id',isloggedin,isauthor,catchasync(campgrounds.deletecampground))





module.exports=router;