import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
    children: ReactNode;
    className?: string;
    maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

const maxWidthMap = {
    "sm": "max-w-screen-sm",
    "md": "max-w-screen-md",
    "lg": "max-w-screen-lg",
    "xl": "max-w-screen-xl",
    "2xl": "max-w-[1600px]",
    "full": "max-w-full"
};

export default function PageContainer({
    children,
    className,
    maxWidth = "2xl"
}: PageContainerProps) {
    return (
        <div className={cn(
            "flex-1 p-6 md:p-8 lg:p-10", // Consistent uniform padding
            className
        )}>
            <div className={cn(
                "mx-auto w-full",
                maxWidthMap[maxWidth]
            )}>
                {children}
            </div>
        </div>
    );
}
