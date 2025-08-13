const express=require('express')
const router=express.Router();
const User=require('../models/user')
const catchasync=require('../utils/catchasync');
const passport = require('passport');
const { storeReturnTo } = require('../middileware');
const user=require('../controllers/user')


router.get('/register',user.registerrenderform);

router.post('/register',catchasync(user.registeruser))



router.get('/login',user.loginrenderform)
router.post('/login',storeReturnTo,passport.authenticate('local',{failureFlash:true,failureRedirect:'/login'}),user.logginguser)

router.get('/logout',user.logoutuser)

module.exports=router;