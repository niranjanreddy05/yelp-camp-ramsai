const axios = require('axios');
const Campground=require('../models/campground');
const {cloudinary}=require('../cloudinary')

// campground index
module.exports.index=async (req,res)=>{
    const campgrounds=await Campground.find({});
    res.render('campgrounds/index',{campgrounds})
}
// adding new campground
module.exports.rendernewform=(req,res)=>{
    res.render('campgrounds/new');
}
module.exports.createcampground=async (req,res,next)=>{
    
    // if(!req.body.campground) throw new ExpressError('Invalid campground data',400)
   const campground = new Campground(req.body.campground);
    
    // Geocode location using MapTiler if MAPTILER_KEY available
    try{
      if(campground.location && process.env.MAPTILER_KEY){
        const geoRes = await axios.get(`https://api.maptiler.com/geocoding/${encodeURIComponent(campground.location)}.json`, { params:{ key: process.env.MAPTILER_KEY } });
        if(geoRes.data.features && geoRes.data.features.length>0){
          const coords = geoRes.data.features[0].geometry.coordinates; // [lng, lat]
          campground.geometry = { type:'Point', coordinates: coords };
        }
      }
    }catch(e){ console.error('Geocode error on create:', e.message); }
campground.image=req.files.map(f=>({url:f.path,filename:f.filename}));
    campground.author=req.user._id;
    await campground.save();
    console.log(campground)
    req.flash('success','successfully created a new campground!!!')

    res.redirect(`/campgrounds/${campground._id}`)

}
// show
module.exports.show=async (req,res)=>{
    const campground=await Campground.findById(req.params.id).populate({path:'reviews',populate:{path:'author'}}).populate('author');

    if(!campground){
        req.flash('error','cannot find that campground');
        res.redirect('/campgrounds')
    }
    res.render('campgrounds/show',{campground})
}
// editing campground
module.exports.rendereditform=async (req,res)=>{
    const {id}=req.params;
    const campground=await Campground.findById(id);
    if(!campground){
        req.flash('error','cannot find that campground');
        return res.redirect('/campgrounds')
    }

    res.render('campgrounds/edit',{campground})
}
module.exports.updatecampground=async (req,res)=>{
    const {id}=req.params;
    const campground=await Campground.findByIdAndUpdate(id, {...req.body.campground});
    // If location changed, re-geocode using MapTiler and update geometry
    try{
        const loc = req.body?.campground?.location;
        const mtKey = process.env.MAPTILER_KEY || process.env.MAPTILER_API_KEY || process.env.MAPTILER_TOKEN;
        if(loc && mtKey){
            const url = 'https://api.maptiler.com/geocoding/' + encodeURIComponent(loc) + '.json?key=' + mtKey;
            const geoRes = await axios.get(url);
            if(geoRes.data && Array.isArray(geoRes.data.features) && geoRes.data.features.length>0){
                const coords = geoRes.data.features[0].geometry.coordinates; // [lng, lat]
                campground.geometry = { type: 'Point', coordinates: coords };
            }
        }
    }catch(err){
        console.error('MapTiler geocoding (update) failed:', err.message);
        // Do not block update if geocoding fails
    }
    const imgs=req.files.map(f=>({url:f.path,filename:f.filename}));
    campground.image.push(...imgs);
    await campground.save();
    if(req.body.deleteImages){
        for(let filename of req.body.deleteImages){
            await cloudinary.uploader.destroy(filename);
        }
    await campground.updateOne({$pull:{image:{filename:{$in:req.body.deleteImages}}}})
    }
    req.flash('success','successfully updated campground!!!')

    res.redirect(`/campgrounds/${campground._id}`)

}
// delete campground
module.exports.deletecampground=async(req,res)=>{
    const {id}=req.params;
    await Campground.findByIdAndDelete(id);
    req.flash('success','successfully deleted a campground!!!')
    res.redirect('/campgrounds');
}