import express from "express";
import LeavesController from "../controllers/LeavesAttendanceController.js";

const LeavesRoute = express.Router();

LeavesRoute.get("/leaves/all", LeavesController.getAllLeaves);
LeavesRoute.get("/leaves/lazy-all", LeavesController.getAllLeavesLazy);
LeavesRoute.post("/leaves/new", LeavesController.insertLeave);
LeavesRoute.put("/leaves/update", LeavesController.updateLeaveMajor);
LeavesRoute.delete("/leaves/remove", LeavesController.deleteLeave);
LeavesRoute.get("/leaves-by/id", LeavesController.getLeavesbyEmployeeID);
LeavesRoute.get("/leave-types/all", LeavesController.getAllLeaveTypes);
LeavesRoute.get("/leave-type/id", LeavesController.getLeaveTypeByID);
LeavesRoute.patch("/leave-type/:leave_type_id", LeavesController.updateLeaveType);
LeavesRoute.delete("/leave-type/del/:leave_type_id", LeavesController.delLeaveType);
LeavesRoute.post("/leave-type/new", LeavesController.insertLeaveType);
// LeavesRoute.post("/employee-wp", EmployeeWPController.insertEmployeeWP);
// EmployeeWPRoute.post("/employee/account", EmployeeWPController.insertEmployeeAcc);
// EmployeeWPRoute.get("/employee/:employee_id", EmployeeWPController.updateEmployee);
// EmployeeWPRoute.patch("/employee/minor-update", EmployeeWPController.updateMinorEmployee);
// EmployeeWPRoute.delete("/employee/del", EmployeeWPController.deleteEmployee);

export default LeavesRoute;