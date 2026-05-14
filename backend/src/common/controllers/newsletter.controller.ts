import { NewsletterDto } from "@/common/dto/newsletter.dto";
import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

@Controller("newsletter")
export class NewsletterController {
    private readonly brevoUrl = "https://api.brevo.com/v3/contacts";

    private getBrevoListId() {
        const rawValue = process.env.BREVO_LIST_ID;
        const listId = rawValue ? Number(rawValue) : 2;

        if (!Number.isInteger(listId) || listId <= 0) {
            throw new BadRequestException("BREVO_LIST_ID must be a positive number");
        }

        return listId;
    }

    @Post("subscribe")
    @AllowAnonymous()
    @HttpCode(HttpStatus.OK)
    async subscribe(@Body() body: NewsletterDto) {
        const response = await fetch(this.brevoUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "api-key": process.env.BREVO_API_KEY!,
            },
            body: JSON.stringify({
                email: body.email,
                listIds: [this.getBrevoListId()],
                updateEnabled: true,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new BadRequestException(data?.message ?? "Failed to subscribe email");
        }

        return { success: true };
    }
}
