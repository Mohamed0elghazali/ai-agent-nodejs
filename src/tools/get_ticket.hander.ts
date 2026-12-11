export function get_ticket(ticketId: number){
    return {
        id : ticketId,
        title: "ticket "+ticketId,
        status: "open",
        assignedUserID: "25",
    };
}