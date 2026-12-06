import { ExpressValidator, body } from "express-validator";

export const userRegistrationValidator = () => {
    return [
        body('email')
            .trim()
            .notEmpty().withMessage("Email is required!")
            .isEmail().withMessage("Invalid Email"),
        body('username')
            .trim()
            .notEmpty().withMessage("Username is req")
            .isLength({min: 3}).withMessage("atleast 3 char")
            .isLength({max: 13}).withMessage("should not exceed 12 char"),
        body('password')
            .trim()
            .isLength({min: 5}).withMessage("should be mroe than 5 char")
            .isLength({max: 8}).withMessage("should not exceeds 8 char"),
        
    ]
}

export const userLoginValidator = () => {
    return [
        body("email").isEmail().withMessage("invalid email"),
        body("username")
            .trim()
            .notEmpty().withMessage("username can't be empty")
    ]
}

