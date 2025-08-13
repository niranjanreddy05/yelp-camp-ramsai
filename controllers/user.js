const User=require('../models/user')




module.exports.registerrenderform=(req,res)=>{
    res.render('users/register')
}
module.exports.registeruser=async(req,res)=>{
    try{
    const {email, username, password}=req.body;
    const user=new User({email,username});
    const registeredUser=await User.register(user,password);
    req.login(registeredUser,err=>{
        if(err) return next(err);
        req.flash('success','Welcome to yelpcamp');
        res.redirect('/campgrounds');
    })
    
    }
    catch(e){
        req.flash('error',e.message);
        res.redirect('register')
    }
    
}


module.exports.loginrenderform=(req,res)=>{
    res.render('users/login');
}

module.exports.logginguser=(req,res)=>{
    req.flash('success','welcome back!!!')
    const redirecturl=res.locals.returnTo || '/campgrounds';
    res.redirect(redirecturl)
}
module.exports.logoutuser=(req,res)=>{
    req.logout(function(err){
        if(err){
            return next(err);
        }
        req.flash('success','good bye!!!')
        res.redirect('/campgrounds')
    });
    
}