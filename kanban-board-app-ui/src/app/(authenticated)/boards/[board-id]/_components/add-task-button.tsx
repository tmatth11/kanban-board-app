import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function AddTaskButton() {
    return (
        <Button    
            size="lg"
        >
            
            <Plus size="60" />
            <span className="hidden md:block">Add New Task</span>
        </Button>
    );
}