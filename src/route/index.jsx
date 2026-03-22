import { createBrowserRouter } from "react-router-dom";
import React from "react";
import Login from "../Pages/Login";
import Home from "../Pages/Home";
import TimeTable from "../Pages/TimeTable";
import RegisterPage from "../Pages/RegisterPage";
import FeesAndMarks from "../Pages/FeesAndMarks";
import App from "../App";
import Material from "../Components/Material";
import Year from "../Components/Year";
import Pdfs from "../Components/Pdfs";
import Subject from "../Components/Subject";
import WaterSortPuzzle from "../Pages/WaterSortPuzzle";
import SearchPage from "../Pages/SearchPage";


const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,         
    children: [
      {
        index: true,
        element: <Login />,
      },
      {
        path: "home",
        element: <Home />,
      },
      {
        path: "timetable",
        element: <TimeTable />,
      },
      {
        path: "register",
        element: <RegisterPage/>
      },
      {
        path: "fees_and_marks",
        element: <FeesAndMarks />,
      },
      {
        path : "material",
        element : <Material/>
      },
      {
        path : "material/:branch",
        element : <Year/>
      },
      {
        path :"material/:branch/:year",
        element : <Pdfs/>
      },
      {
        path : "material/:branch/:year/:subject",
        element : <Subject/>
      },
      {

        path: 'game',
        element: <WaterSortPuzzle />

      },
      {
        path: 'search',
        element: <SearchPage/>
      }
    ],
  },
]);

export default router;
