if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require("path");
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/expresserror');
const campgrounds = require('./routes/campgrounds');
const reviews = require('./routes/reviews');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const localStrategy = require('passport-local');
const User = require('./models/user');
const userRoute = require('./routes/user');
const MongoStore = require('connect-mongo');

// === MONGODB CONNECTION ===
const dbUrl = process.env.MONGODB_URL || 'mongodb://localhost:27017/yelp-camp';

mongoose.connect(dbUrl)
    .then(() => {
        console.log("Database connected");
    })
    .catch(err => {
        console.error("Connection error:", err);
    });

// === VIEW ENGINE ===
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.engine('ejs', ejsMate);

// === MIDDLEWARE ===
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// === SESSION STORE ===
const store = MongoStore.create({
    mongoUrl: dbUrl,
    secret: process.env.SESSION_SECRET || 'thisissecret',
    touchAfter: 24 * 60 * 60 // lazy update (1 day)
});

store.on("error", function (e) {
    console.log("SESSION STORE ERROR", e);
});

const sessionConfig = {
    store,
    name: 'session', // custom cookie name
    secret: process.env.SESSION_SECRET || 'thisissecret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};
app.use(session(sessionConfig));
app.use(flash());

// === PASSPORT ===
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// === GLOBAL TEMPLATE VARIABLES ===
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

// === ROUTES ===
app.use('/campgrounds', campgrounds);
app.use('/campgrounds/:id/reviews', reviews);
app.use('/', userRoute);

app.get('/', (req, res) => {
    res.render('home');
});

// === ERROR HANDLING ===
app.all('*', (req, res, next) => {
    next(new ExpressError('Page not found', 404));
});

<<<<<<< HEAD
app.listen(3019,()=>{
    console.log('serving on port 3019')
}) 
=======
app.use((err, req, res, next) => {
    const { statuscode = 500 } = err;
    if (!err.message) err.message = 'Oh no, something went wrong!';
    res.status(statuscode).render('error', { err });
});

// === SERVER LISTEN ===
const PORT = process.env.PORT || 3019;
app.listen(PORT, () => {
    console.log(`Serving on port ${PORT}`);
});
>>>>>>> dacabf9 (Updated backend with MapTiler integration)
