import { Router, type IRouter } from "express";
import healthRouter from "./health";
import reportsRouter from "./reports";
import stockRouter from "./stock";

const router: IRouter = Router();

router.use(healthRouter);
router.use(reportsRouter);
router.use(stockRouter);

export default router;
