import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import dotenv from 'dotenv';

dotenv.config();


passport.use(new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_REDIRECT_URI,
            proxy: true
        },
        async (accessToken, refreshToken, profile, done) => {
            // try{
            //     let user = await User.findOne({googleId: profile.id});
            //     console.log(user)
            //     console.log(profile);
            //     console.log(process.env.NODE_ENV);

            //     if(!user) {
            //         user = await User.create({
            //             firstName: profile._json.given_name,
            //             lastName: profile._json.family_name,
            //             password: null,
            //             email: profile._json.email,
            //             googleId: profile.id,
            //             username: generateUsername(profile._json.given_name)
            //         });
            //     }

            //     return done(null, user);
            // }catch (error){
            //     return done(error, null);
            // }
            console.log(profile);
        })
);

passport.serializeUser((user, done) => {
    done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    }catch (error) {
        done(error, null);
    }
});


export default passport;
export const google_authenticate = passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'
});

//user

const createToken = (userId) => {
    return jwt.sign({ _id: userId},  process.env.JWT_SECRET, { expiresIn: '7d'});
}

export const google_callback = (req, res, next) => {
    passport.authenticate('google', (err, user, info) => {
        if (err)  return next(err);

        req.logIn(user, (err) => {
            if (err) return next(err);

            console.log(req.user)

            const token = createToken(req.user._id);

            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
                domain: process.env.COOKIE_DOMAIN,
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });


            res.redirect("http://localhost:3000");
        });
    })(req, res, next);
}

export const getUser = (req, res) => {
    if (req.isAuthenticated()) {
        return res.json(req.user);            // whatever you stored in deserializeUser
    }
    res.status(401).json({ message: 'Not authenticated' });
}


export const logout = (req, res, next) => {
    req.logout(function (err) {
        if (err) return next(err);

        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
        });

        req.session.destroy(err => {
            if (err) return next(err);

            res.clearCookie('connect.sid', {
                path: '/',
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'None' : false,
            });

            // ✅ Just respond with JSON
            res.status(200).json({ message: 'Logged out successfully' });
        });
    });
};

