```
# Hospital Management App(main branch)

To manage appointment, patient history, payments(separate branch), pharmacy management(finding alternative medicines)(separate branch), medical staff(separate branch), integrate a small llm(locally trained) for summarizing the patient health status for pateint for doctors(separate branch). Integarate a workout(specilized) for specific patients(separate branch), emergency cases(separate branch)

## Roles

- Admin: Manage everything
- Doctor: Attend the patients
- Patient: just books the appointment and confirm the completion

## Entities

### User

#### Admin

- registers the doctor and send the auth creditials using the mail service.
- block/unblock users
- create/activate/decativate department
- reschedule appointments or tranfer to other doctor of same department
- doctor wise room assignment and reallocation.

#### Doctor

- set availability for next 7 days
- attend the pateint and mark the presence/absense
- record the prescription for that appointment.
- send request for room reallocation if needed.

#### Pateint

- book an appointment based on the doctor's availablity
- can view history
- confirm the appointment completion


### Department

patent to department (many to many)
doctor to department (many to one)

### Rooms

rooms to doctors (many to many)
rooms to department(many to many)

-- though both are rare things to have many to many situation

```