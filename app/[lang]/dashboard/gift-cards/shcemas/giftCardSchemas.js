import { z } from "zod";
import { cardCode, cardsbalance, cardsGroup, expiredAt, count } from "./index";

export const AddGiftCardSchema = (existingCardNumbers) => z.object({
    ...cardCode(existingCardNumbers),
    ...cardsbalance,
    ...cardsGroup,
    ...expiredAt
})


export const addGiftCardsBatchSchema = z.object({
    ...count,
    ...cardsbalance,
    ...cardsGroup,
    ...expiredAt
});
