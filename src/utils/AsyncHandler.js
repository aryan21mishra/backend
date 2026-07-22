// const asyncHandler=(fn)=>{()=>{}}

export const asyncHandler = (requestHandler) => async (req, res, next) => {
  try {
    await requestHandler(req, res, next);
  } catch (error) {
    res.status(error.code || 500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
Using Promise
const asyncHandler=(requestHandler)=>(req, res, next)=>{
    Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))
}
*/

/* 
why we write this code?

Manually Handling Errors with try-catch
javascript
Copy code
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
🟡 Problem: We have to repeat try-catch in every route, which makes the code repetitive and hard to maintain.

Solution: asyncHandler
To avoid writing try-catch in every route, we create asyncHandler
*/
