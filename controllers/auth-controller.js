const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
  try {
    //extract user information from the req.body
    const { username, email, password, role } = req.body;
    //check if the user is already exists in the db or not
    const checkExistingUser = await User.findOne({
      $or: [{ username }, { email }],
    });
    if (checkExistingUser) {
      return res.status(400).json({
        success: false,
        message:
          "Username or email already exists in the DB, Please try with a different username or email",
      });
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      //create a new User
      const createNewUser = new User({
        username,
        email,
        password: hashedPassword,
        role: role || "user",
      });
      await createNewUser.save();

      if (createNewUser) {
        res.status(201).json({
          success: true,
          message: "User Registered Successfully",
          data: createNewUser,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "User Registration Failed",
        });
      }
    }
  } catch (e) {
    res.status(500).json({
      success: false,
      message: "Something went wrong, try again after sometime",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
      if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Invalid Credentials",
      });
    }
    //if the password is correct or not
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: `Invalid Password or User not exists`,
      });
    }

    const accessToken = jwt.sign({
      userId: user._id,
      username: user.username,
      role: user.role
    }, process.env.JWT_SECRET_KEY, {expiresIn: '30m'});

    res.status(200).json({
      success: true,
      message: 'User Logged in successfully!!!',
      accessToken
    })

  } catch (e) {
    res.status(500).json({
      success: false,
      message: "Something went wrong, try again after sometime",
    });
  }
};

//change password
const changePassword = async(req, res)=>{
  try{
    const userId = req.userInfo.userId;
    const {oldPassword, newPassword} = req.body;
    const user = await User.findById(userId);
    if(!user){
      return res.status(400).json({
        success: false,
        message: "User not found"
      })
    }
    //check the old password whether correct or not
    const isPasswordMatched = await bcrypt.compare(oldPassword, user.password);
    if(!isPasswordMatched){
      return res.status(400).json({
        success: false,
        message: "Passowrd does not match, please try again"
      })
    }
    //hash the new password
    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt)

    //update user password
    user.password = newHashedPassword;
    await user.save();
    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    })
  }catch(e){
     res.status(500).json({
      success: false,
      message: "Something went wrong, try again after sometime",
    });
  }
}

module.exports = {
  loginUser,
  registerUser,
  changePassword
};
