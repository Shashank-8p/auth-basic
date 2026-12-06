import mongoose, {Schema} from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import crypto from "crypto";

const userSchema = new Schema({
    avatar: {
        type: {
            url: String,
            localpath: String
        },
        default: {
            url: `https://placeholder.co/600x400`,
            localpath: "",
        }
    },
    username: {
        type: String,
        trim: true,
        required: true,
        lowercase: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
    },
    isEmailVerifed: {
        type: Boolean,
        default: false,
    },
    forgortPasswordToken: {
        type: String
    },
    forgortPasswordExp: {
        type: Date,
        
    },
    emailVerificationToken: { 
        type: String 
    },
    emailVerificationExpiry: { 
        type: Date 
    },
    refreshToken: { 
        type: String 
    },
}, {timestamps: true})

userSchema.pre("save", async function(next){
    if(!this.isModified("password") ) return;
    this.password = await bcrypt.hash(this.password, 10)
}) //before saving in the DB

//making own methods in the schema so we can use not only the datafields but also methods
userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function(){
    return jwt.sign({
        _id: this._id,
        email: this.email,
    },
    process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
)
}
userSchema.methods.generateRefreshToken = function(){
    return jwt.sign({
        _id: this._id,
        email: this.email,
    },
    process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
)
}

userSchema.methods.genTempToken = function(){
    const unHashedToken = crypto.randomBytes(20).toString("hex")

    const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex")

    const tokenExpiry = Date.now() + (20*60*1000) //20min

    return {hashedToken, unHashedToken, tokenExpiry}
}

export const User = mongoose.model(
    "User", userSchema
)