import validator from "validator";

class AuthValidator {
  static validateEmail(email) {
    if (validator.isEmpty(email)) {
      return "Email is required";
    }

    if (!validator.isEmail(email)) {
      return "Email format is invalid";
    }

    if (!validator.isLength(email, { max: 50 })) {
      return "Email must be no more than 50 characters long";
    }

    return null;
  }

  static validatePassword(password) {
    if (validator.isEmpty(password)) {
      return "Password is required";
    }

    if (!validator.isLength(password, { min: 6 })) {
      return "Password must be at least 6 characters long";
    }

    if (!validator.matches(password, /\d/)) {
      return "Password must contain at least one digit";
    }

    if (!validator.matches(password, /[A-Z]/)) {
      return "Password must contain at least one uppercase letter";
    }

    if (!validator.matches(password, /[a-z]/)) {
      return "Password must contain at least one lowercase letter";
    }

    return null;
  }
}

export default AuthValidator;
