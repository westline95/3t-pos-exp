import express from "express";
import EmployeeWPController from "../controllers/EmployeeWPController.js";

const EmployeeWPRoute = express.Router();

EmployeeWPRoute.get("/employee-wp/all", EmployeeWPController.getAllEmployeeWP);
EmployeeWPRoute.get("/employee-wp/lazy-all", EmployeeWPController.getAllEmployeeWPLazy);
EmployeeWPRoute.get("/employee-wp/id", EmployeeWPController.getEmployeeWPbyID);
// EmployeeWPRoute.post("/employee-wp", EmployeeWPController.insertEmployeeWP);
// EmployeeWPRoute.post("/employee/account", EmployeeWPController.insertEmployeeAcc);
// EmployeeWPRoute.get("/employee/:employee_id", EmployeeWPController.updateEmployee);
// EmployeeWPRoute.patch("/employee/minor-update", EmployeeWPController.updateMinorEmployee);
// EmployeeWPRoute.delete("/employee/del", EmployeeWPController.deleteEmployee);

export default EmployeeWPRoute;