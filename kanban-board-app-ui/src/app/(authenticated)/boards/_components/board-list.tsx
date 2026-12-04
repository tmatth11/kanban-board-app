import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
} from "@/components/ui/sidebar";


export default function BoardList({
    boardCount,
}: {
    boardCount: number | null;
}) {

    return (
        <SidebarGroup>
            <SidebarGroupLabel>
                ALL BOARDS ({boardCount ? boardCount : "?"})
            </SidebarGroupLabel>
            <SidebarGroupContent>
                
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
