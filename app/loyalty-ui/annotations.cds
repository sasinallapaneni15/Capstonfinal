using LoyaltyService from '../../srv/loyalty-service';


// =====================================================
// CUSTOMERS
// =====================================================

annotate LoyaltyService.Customers with @(
    UI.HeaderInfo : {
        TypeName       : 'Customer',
        TypeNamePlural : 'Customers',

        Title : {
            Value : name
        },

        Description : {
            Value : email
        }
    },

    UI.SelectionFields : [
        name,
        email,
        tier
    ],

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Value : name,
            Label : 'Customer Name'
        },
        {
            $Type : 'UI.DataField',
            Value : email,
            Label : 'Email'
        },
        {
            $Type : 'UI.DataField',
            Value : totalPoints,
            Label : 'Total Points'
        },
        {
            $Type : 'UI.DataField',
            Value : tier,
            Label : 'Loyalty Tier'
        }
    ],

    UI.FieldGroup #CustomerInformation : {
        Data : [
            {
                $Type : 'UI.DataField',
                Value : name,
                Label : 'Customer Name'
            },
            {
                $Type : 'UI.DataField',
                Value : email,
                Label : 'Email'
            },
            {
                $Type : 'UI.DataField',
                Value : totalPoints,
                Label : 'Total Points'
            },
            {
                $Type : 'UI.DataField',
                Value : tier,
                Label : 'Loyalty Tier'
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Customer Information',
            Target : '@UI.FieldGroup#CustomerInformation'
        },
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Purchase History',
            Target : 'transactions/@UI.LineItem'
        },
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Redemption History',
            Target : 'redemptions/@UI.LineItem'
        }
    ]
);


// =====================================================
// TRANSACTIONS
// =====================================================

annotate LoyaltyService.Transactions with @(
    UI.HeaderInfo : {
        TypeName       : 'Customer Transaction',
        TypeNamePlural : 'Customer Transactions',

        Title : {
            Value : channel
        },

        Description : {
            Value : pointsEarned
        }
    },

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Value : channel,
            Label : 'Channel'
        },
        {
            $Type : 'UI.DataField',
            Value : amount,
            Label : 'Amount'
        },
        {
            $Type : 'UI.DataField',
            Value : txnDate,
            Label : 'Transaction Date'
        },
        {
            $Type : 'UI.DataField',
            Value : pointsEarned,
            Label : 'Points Earned'
        }
    ],

    UI.FieldGroup #TransactionInformation : {
        Data : [
            {
                $Type : 'UI.DataField',
                Value : channel,
                Label : 'Channel'
            },
            {
                $Type : 'UI.DataField',
                Value : amount,
                Label : 'Amount'
            },
            {
                $Type : 'UI.DataField',
                Value : txnDate,
                Label : 'Transaction Date'
            },
            {
                $Type : 'UI.DataField',
                Value : pointsEarned,
                Label : 'Points Earned'
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Transaction Information',
            Target : '@UI.FieldGroup#TransactionInformation'
        }
    ]
);


// =====================================================
// REDEMPTIONS
// =====================================================

annotate LoyaltyService.Redemptions with @(
    UI.HeaderInfo : {
        TypeName       : 'Redemption',
        TypeNamePlural : 'Redemptions',

        Title : {
            Value : remarks
        },

        Description : {
            Value : pointsUsed
        }
    },

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Value : pointsUsed,
            Label : 'Points Used'
        },
        {
            $Type : 'UI.DataField',
            Value : redeemDate,
            Label : 'Redemption Date'
        },
        {
            $Type : 'UI.DataField',
            Value : remarks,
            Label : 'Remarks'
        }
    ],

    UI.FieldGroup #RedemptionInformation : {
        Data : [
            {
                $Type : 'UI.DataField',
                Value : pointsUsed,
                Label : 'Points Used'
            },
            {
                $Type : 'UI.DataField',
                Value : redeemDate,
                Label : 'Redemption Date'
            },
            {
                $Type : 'UI.DataField',
                Value : remarks,
                Label : 'Remarks'
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Redemption Information',
            Target : '@UI.FieldGroup#RedemptionInformation'
        }
    ]
);