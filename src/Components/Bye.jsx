import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { MdCancel } from "react-icons/md";
import { FaCloudUploadAlt } from "react-icons/fa";
import axios from 'axios';
import { FaFilePdf } from "react-icons/fa";
import { LoaderIcon } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import bye from '../assets/bye.png'
import ax from '../assets/ax.png'
const Bye = ({ close }) => {
    const [loading, setLoading] = useState(false);
    const params = useParams();
    const branch = params.branch;
    const year = params.year;
    const subject = params.subject;
    
    const allBranches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVL', 'IT', 'AIDS', 'CS-AI', 'CS-D', 'CS-C', 'ECM'];
    
    const [data, setData] = useState({
        branch: branch ? [branch] : [],
        year: year ? [year] : [],
        subject: subject,
        title: '',
    })
    

    const handleOnChange = (e) => {
        const { name, value } = e.target;
        setData((prev) => {
            return {
                ...prev,
                [name]: value,
            }
        })
    }

    const handleBranchChange = (e) => {
        const selectedBranch = e.target.value;
        
        if (selectedBranch === 'ALL') {
            setData((prev) => ({
                ...prev,
                branch: [...allBranches]
            }));
        } else if (selectedBranch && !data.branch.includes(selectedBranch)) {
            setData((prev) => ({
                ...prev,
                branch: [...prev.branch, selectedBranch]
            }));
        }
    }

    const removeBranch = (branchToRemove) => {
        setData((prev) => ({
            ...prev,
            branch: prev.branch.filter(b => b !== branchToRemove)
        }));
    }

    const handleFileChange = async (e) => {
        setLoading(true);
        const file = e.target.files[0];
        if (!file) return;

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await axios.post(
                "https://database-9qqy.onrender.com/pdf/upload",
                formData
            );
            
            if (response.data.success) {
                
                setData(prev => ({
                    ...prev,
                    file: response.data.data.previewLink,
                    title : response.data.data.original_name
                }));
                
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            const redgNo = localStorage.getItem("redgNo");
            if (!redgNo) {
                alert("Please login to continue");
                return;
            }
            const response = await axios.post("https://database-9qqy.onrender.com/pdf/submit", {
                    Branch: data.branch,
                    Year: data.year,
                    Subject: data.subject.trim(),
                    Title: data.title,
                    Url: data.file,
                    RedgNo: localStorage.getItem("redgNo")
            });
            console.log(response.data);
            console.log(data);
            
        } catch (error) {
            console.error(error);
        } finally {
            close();
        }
    }

    return (
        <section className=' fixed top-0 bottom-0 left-0 right-0 flex justify-center text-slate-200 bg-black/90'>
            <div className=' my-auto mx-auto '>
                <div className='border border-[#222528] w-85 bg-black rounded-2xl'>
                    <form action="" className='grid p-5 rounded-2xl gap-4' onSubmit={handleSubmit}>
                        <div className='flex justify-between items-center'>
                            
                        </div>
                        <img src={ax}/>

                        <img src={bye}/>
                        
                        
                        
                        
                        
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Bye