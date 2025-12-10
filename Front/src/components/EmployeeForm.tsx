import React, { useState, useEffect } from 'react';
import type { Employee } from '../types/Employee';
import { Loader } from 'lucide-react';
import { useFormSubmit } from '../hooks/handleSubmitItem';

interface EmployeeFormProps {
    isEdit: boolean;
    setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
    initItemData: Employee;
    setInitItemData: React.Dispatch<React.SetStateAction<Employee | null>>;
    onRefresh?: () => void;
}

const EmployeeForm = ({ isEdit, setIsEdit, initItemData, setInitItemData, onRefresh }: EmployeeFormProps) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');

    // Populate form fields if in edit mode
    useEffect(() => {
        if (isEdit && initItemData) {
            setFullName(initItemData.fullName || '');
            setEmail(initItemData.email || '');
            setPhone(initItemData.phone || '');
            setAddress(initItemData.address || '');
        }
    }, [isEdit, initItemData]);

    const { isLoading, submit } = useFormSubmit({
        endpoint: 'employees',
        isEdit,
        itemId: initItemData?.id,
        setIsEdit,
        setInitItemData,
        onRefresh
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const employeeData = {
            fullName,
            email,
            phone,
            address
        };

        submit(employeeData, () => {
            // reset fields
            setFullName('');
            setEmail('');
            setPhone('');
            setAddress('');
        });
    };

    return (
        <form onSubmit={handleSubmit} className="relative w-full overflow-hidden bg-white">
            <div className="space-y-4 p-1">
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Full Name</label>
                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., John Doe"
                        className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g., john@example.com"
                        className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Phone Number</label>
                    <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g., +123456789"
                        className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Address</label>
                    <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g., 123 Main St"
                        className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        required
                    />
                </div>

                {/* Footer */}
                <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
                    <span className="text-sm text-gray-500 font-medium">1 / 1</span>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2`}
                    >
                        {isLoading ? (
                            <>
                                <Loader className="w-4 h-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Employee'
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
};

export default EmployeeForm;
